import { Camera, Map, ViewAnnotation, type CameraRef } from '@maplibre/maplibre-react-native';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import {
  clearScrapPostDraft,
  getScrapPostDraft,
  savePickupAddress,
  type PickupAddress,
} from '@/context/scrap-post-draft';

type Coordinates = { latitude: number; longitude: number } | null;
type DialogState = { title: string; message: string; tone?: 'success' | 'error' | 'info'; onConfirm?: () => void };

const INITIAL_ZOOM = 13.2;
const PICKUP_MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

type AddressFieldProps = {
  label: string;
  value: string;
  placeholder: string;
  onChangeText: (value: string) => void;
  required?: boolean;
  keyboardType?: 'default' | 'number-pad' | 'numeric' | 'email-address';
  maxLength?: number;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
};

function AddressField({
  label,
  value,
  placeholder,
  onChangeText,
  required = true,
  keyboardType = 'default',
  maxLength,
  autoCapitalize = 'words',
}: AddressFieldProps) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>
        {label}{required ? <Text style={styles.requiredMark}> *</Text> : null}
      </Text>
      <TextInput
        accessibilityLabel={label}
        style={styles.input}
        value={value}
        placeholder={placeholder}
        placeholderTextColor="#929E95"
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        returnKeyType="next"
      />
    </View>
  );
}

function firstNonEmpty(...values: Array<string | null | undefined>) {
  return values.find((value) => typeof value === 'string' && value.trim())?.trim() ?? '';
}

export default function PickupAddressScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const horizontalPadding = width >= 768 ? 28 : width < 360 ? 14 : 18;
  const contentMaxWidth = 760;
  const mapHeight = useMemo(
    () => width >= 768 ? 370 : Math.max(270, Math.min(width * 0.74, 330)),
    [width],
  );

  const cameraRef = useRef<CameraRef | null>(null);

  const [building, setBuilding] = useState('');
  const [street, setStreet] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [searchText, setSearchText] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  // Start without a fabricated city coordinate. The map is mounted only
  // after the device provides a real location or the user searches a place.
  const [coordinates, setCoordinates] = useState<Coordinates>(null);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [addressSaved, setAddressSaved] = useState(false);
  const [dialog, setDialog] = useState<DialogState | null>(null);

  const showDialog = (title: string, message: string, tone: DialogState['tone'] = 'info', onConfirm?: () => void) => {
    setDialog({ title, message, tone, onConfirm });
  };

  const applyGeocodedAddress = (address: Location.LocationGeocodedAddress) => {
    const streetValue = firstNonEmpty(address.street, address.name, address.streetNumber);
    const localityValue = firstNonEmpty(address.district, address.subregion, address.name);

    if (streetValue) setStreet(streetValue);
    if (localityValue) setLocality(localityValue);
    if (address.city?.trim()) setCity(address.city.trim());
    else if (address.subregion?.trim()) setCity(address.subregion.trim());
    if (address.region?.trim()) setState(address.region.trim());
    if (address.postalCode?.trim()) {
      setPinCode(address.postalCode.replace(/\D/g, '').slice(0, 6));
    }
  };


  const animateMapTo = (nextCoordinates: NonNullable<Coordinates>, label: string) => {
    setCoordinates(nextCoordinates);
    setAddressSaved(false);
    setSearchText(label);
    cameraRef.current?.easeTo({
      center: [nextCoordinates.longitude, nextCoordinates.latitude],
      zoom: 16,
      duration: 550,
    });
  };

  // Tapping anywhere on the map moves the pickup pin to that exact
  // geographic coordinate. MapLibre v11 PressEvent exposes nativeEvent.lngLat.
  const handleMapPress = (event: {
    nativeEvent: {
      lngLat: [number, number] | { lng: number; lat: number };
    };
  }) => {
    const value = event.nativeEvent.lngLat;
    const longitude = Array.isArray(value) ? value[0] : value.lng;
    const latitude = Array.isArray(value) ? value[1] : value.lat;

    if (
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 && latitude <= 90 &&
      longitude >= -180 && longitude <= 180
    ) {
      setCoordinates({ latitude, longitude });
      setAddressSaved(false);
    }
  };

  const handlePinDragEnd = (event: {
    nativeEvent: {
      geometry?: { coordinates?: [number, number] };
      lngLat?: [number, number] | { lng: number; lat: number };
      coordinate?: [number, number] | { longitude: number; latitude: number };
    };
  }) => {
    const nativeEvent = event.nativeEvent;
    let longitude: number | undefined;
    let latitude: number | undefined;

    // MapLibre annotation events expose the dragged point as GeoJSON geometry.
    if (nativeEvent.geometry?.coordinates?.length === 2) {
      [longitude, latitude] = nativeEvent.geometry.coordinates;
    } else if (Array.isArray(nativeEvent.lngLat)) {
      [longitude, latitude] = nativeEvent.lngLat;
    } else if (nativeEvent.lngLat && typeof nativeEvent.lngLat === 'object') {
      longitude = nativeEvent.lngLat.lng;
      latitude = nativeEvent.lngLat.lat;
    } else if (Array.isArray(nativeEvent.coordinate)) {
      [longitude, latitude] = nativeEvent.coordinate;
    } else if (nativeEvent.coordinate && typeof nativeEvent.coordinate === 'object') {
      longitude = nativeEvent.coordinate.longitude;
      latitude = nativeEvent.coordinate.latitude;
    }

    if (
      typeof latitude === 'number' &&
      typeof longitude === 'number' &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 && latitude <= 90 &&
      longitude >= -180 && longitude <= 180
    ) {
      setCoordinates({ latitude, longitude });
      setAddressSaved(false);
    }
  };

  const saveSelectedAddress = async () => {
    if (!coordinates) {
      showDialog('Choose a pickup point', 'Tap anywhere on the map or drag the red pin to the exact place where your scrap should be collected.', 'info');
      return;
    }

    Keyboard.dismiss();
    setIsSavingAddress(true);
    try {
      const results = await Location.reverseGeocodeAsync(coordinates);
      const address = results[0];

      if (!address) {
        showDialog('Address not found', 'We could not identify a street address at this pin. You can still fill in the address fields manually.', 'info');
        return;
      }

      applyGeocodedAddress(address);
      setAddressSaved(true);
      const readable = [
        address.street,
        address.district,
        address.city,
        address.postalCode,
      ].filter(Boolean).join(', ');

      if (readable) setSearchText(readable);
      showDialog('Address details added', 'We filled in the available address details. Please review them and edit anything that needs correcting.', 'success');
    } catch {
      showDialog('Could not fetch the address', 'Please check your internet connection, or enter the address details manually.', 'error');
    } finally {
      setIsSavingAddress(false);
    }
  };

  const searchAddress = async () => {
    const query = searchText.trim();
    if (!query) {
      showDialog('Where should we search?', 'Enter an area, street, city or postal code in the search box.', 'info');
      return;
    }

    Keyboard.dismiss();
    setIsSearching(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        showDialog('Location permission needed', 'Allow location access to search this address, or enter the pickup details manually.', 'info');
        return;
      }

      const results = await Location.geocodeAsync(query);
      if (!results.length) {
        showDialog('Location not found', 'Try a more complete street address, area name or postal code.', 'error');
        return;
      }

      const match = results[0];
      animateMapTo(
        { latitude: match.latitude, longitude: match.longitude },
        query,
      );
    } catch {
      showDialog('Search unsuccessful', 'We could not find that location. Check the spelling or enter the address manually.', 'error');
    } finally {
      setIsSearching(false);
    }
  };

  const useCurrentLocation = async () => {
    setIsLocating(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        showDialog('Allow your location', 'Enable location permission for Scrapify, or search for your pickup address manually.', 'info');
        return;
      }

      // Prefer a fresh fix so an old cached position cannot open the map
      // in a different country. Fall back to a recent cached fix only if GPS
      // cannot obtain a fresh position.
      let position: Location.LocationObject;
      try {
        position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
          mayShowUserSettingsDialog: true,
        });
      } catch (gpsError) {
        const lastKnown = await Location.getLastKnownPositionAsync({
          maxAge: 5 * 60 * 1000,
          requiredAccuracy: 2000,
        });
        if (!lastKnown) throw gpsError;
        position = lastKnown;
      }

      const nextCoordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      if (
        !Number.isFinite(nextCoordinates.latitude) ||
        !Number.isFinite(nextCoordinates.longitude)
      ) {
        throw new Error('Device returned invalid coordinates.');
      }

      setCoordinates(nextCoordinates);
      setAddressSaved(false);
      setSearchText('Current location');
      cameraRef.current?.easeTo({
        center: [nextCoordinates.longitude, nextCoordinates.latitude],
        zoom: 16,
        duration: 700,
      });
    } catch {
      showDialog('Could not find your location', 'Turn on Location Services and allow Scrapify to access your location. You can also search for your area.', 'error');
    } finally {
      setIsLocating(false);
    }
  };

  // Automatically centre the map on the device's current position on screen entry.
  useEffect(() => {
    void useCurrentLocation();
    // Run once when this screen mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const validateAddress = (): PickupAddress | null => {
    const requiredFields: Array<[string, string]> = [
      ['Building / door number', building],
      ['Street / road', street],
      ['Area / locality', locality],
      ['City', city],
      ['State', state],
      ['PIN code', pinCode],
    ];
    const missing = requiredFields.find(([, value]) => !value.trim());
    if (missing) {
      showDialog('One more detail needed', `Please enter your ${missing[0].toLowerCase()} to continue.`, 'info');
      return null;
    }

    if (!/^\d{6}$/.test(pinCode.trim())) {
      showDialog('Check the PIN code', 'Please enter a valid 6-digit PIN code before submitting your scrap post.', 'error');
      return null;
    }

    return {
      building: building.trim(),
      street: street.trim(),
      locality: locality.trim(),
      city: city.trim(),
      state: state.trim(),
      pinCode: pinCode.trim(),
      latitude: coordinates?.latitude ?? null,
      longitude: coordinates?.longitude ?? null,
    };
  };

  const submitScrapPost = () => {
    const address = validateAddress();
    if (!address) return;

    savePickupAddress(address);
    const draft = getScrapPostDraft();
    const itemCount = draft?.photos.length ?? 0;

    showDialog(
      'Pickup address confirmed',
      `Your address has been added to this scrap post. ${itemCount} photo(s) are attached. Live posting will be enabled when the Scrapify backend is connected.`,
      'success',
      () => {
        clearScrapPostDraft();
        router.replace('/(tabs)/home');
      },
    );
  };

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/home');
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <View style={[styles.page, { maxWidth: contentMaxWidth }]}>
          <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
            <View style={styles.brandRow}>
              <Text style={styles.logo}>♻</Text>
              <Text style={styles.brandName}>SCRAPIFY</Text>
            </View>
            <View style={styles.sellerBadge}>
              <Text style={styles.sellerBadgeText}>SELLER</Text>
              <Text style={styles.sellerBadgeIcon}>↕</Text>
            </View>
          </View>

          <ScrollView
            style={styles.flex}
            contentContainerStyle={{
              paddingHorizontal: horizontalPadding,
              paddingBottom: 22,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.titleRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Go back to scrap details"
                hitSlop={10}
                style={styles.backButton}
                onPress={handleBack}
              >
                <Text style={styles.backArrow}>‹</Text>
              </Pressable>
              <View style={styles.titleContent}>
                <Text style={styles.title}>Confirm pickup address</Text>
                <Text style={styles.subtitle}>
                  Drag the pin to the exact place where the scrap should be collected.
                </Text>
              </View>
            </View>

            <View style={[styles.mapCard, { height: mapHeight }]}>
              {coordinates ? (
                <Map
                  style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
                  mapStyle={PICKUP_MAP_STYLE}
                  compass
                  attribution
                  logo
                  touchRotate={false}
                  touchPitch={false}
                  dragPan
                  touchZoom
                  onPress={handleMapPress}
                  testID="scrapify-pickup-map"
                >
                  <ViewAnnotation
                    lngLat={[coordinates.longitude, coordinates.latitude]}
                    anchor="bottom"
                    draggable
                    onDragEnd={handlePinDragEnd}
                  >
                    <View style={styles.zomatoPinWrap} collapsable={false}>
                      <View style={styles.zomatoPinTail} />
                      <View style={styles.zomatoPinHead}>
                        <View style={styles.zomatoPinInner}>
                          <Text style={styles.zomatoPinCenter}>S</Text>
                        </View>
                      </View>
                    </View>
                  </ViewAnnotation>
                  <Camera
                    ref={cameraRef}
                    initialViewState={{
                      center: [coordinates.longitude, coordinates.latitude],
                      zoom: INITIAL_ZOOM,
                      bearing: 0,
                      pitch: 0,
                    }}
                  />
                </Map>
              ) : (
                <View style={styles.mapLoading}>
                  <ActivityIndicator size="large" color="#075C43" />
                  <Text style={styles.mapLoadingText}>
                    {isLocating ? 'Finding your current location…' : 'Search for a location to show the map'}
                  </Text>
                </View>
              )}

              <View pointerEvents="box-none" style={styles.mapOverlay}>
                <View style={styles.mapSearchRow}>
                  <TextInput
                    accessibilityLabel="Search area, street or PIN code"
                    style={styles.mapSearchInput}
                    placeholder="Search area, street or PIN code"
                    placeholderTextColor="#78877D"
                    value={searchText}
                    onChangeText={setSearchText}
                    onSubmitEditing={searchAddress}
                    returnKeyType="search"
                    autoCorrect={false}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Search address"
                    style={styles.searchButton}
                    onPress={searchAddress}
                    disabled={isSearching}
                  >
                    {isSearching ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.searchButtonText}>⌕</Text>
                    )}
                  </Pressable>
                </View>


                <View style={styles.mapBottomControls}>
                  <Pressable
                    accessibilityRole="button"
                    style={[styles.currentLocationButton, isLocating && styles.actionDisabled]}
                    onPress={useCurrentLocation}
                    disabled={isLocating}
                  >
                    {isLocating ? (
                      <ActivityIndicator size="small" color="#075C43" />
                    ) : (
                      <Text style={styles.currentLocationIcon}>◎</Text>
                    )}
                    <Text style={styles.currentLocationText}>
                      {isLocating ? 'Locating...' : 'Use current location'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save selected pickup address"
              style={[
                styles.saveAddressButton,
                (!coordinates || isSavingAddress) && styles.actionDisabled,
              ]}
              onPress={saveSelectedAddress}
              disabled={!coordinates || isSavingAddress}
            >
              {isSavingAddress ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.saveAddressButtonText}>Save address</Text>
              )}
            </Pressable>

            <Text style={styles.addressEyebrow}>
              {addressSaved ? 'ADDRESS FETCHED · REVIEW AND EDIT BELOW' : 'FULL ADDRESS · SAVE PIN TO AUTO-FILL, EDITABLE'}
            </Text>

            <AddressField
              label="Building / door number"
              value={building}
              onChangeText={setBuilding}
              placeholder="e.g. Building 12, Door 4"
            />
            <AddressField
              label="Street / road"
              value={street}
              onChangeText={setStreet}
              placeholder="Street name"
            />
            <AddressField
              label="Area / locality"
              value={locality}
              onChangeText={setLocality}
              placeholder="Locality"
            />
            <AddressField
              label="City"
              value={city}
              onChangeText={setCity}
              placeholder="City"
            />
            <AddressField
              label="State"
              value={state}
              onChangeText={setState}
              placeholder="State"
            />
            <AddressField
              label="PIN code"
              value={pinCode}
              onChangeText={(value) => setPinCode(value.replace(/\D/g, '').slice(0, 6))}
              placeholder="6-digit PIN"
              keyboardType="number-pad"
              maxLength={6}
              autoCapitalize="none"
            />

            <Text style={styles.helperText}>
              Building / door number is mandatory. The map suggests the street and locality; review and edit every field before submitting.
            </Text>
          </ScrollView>

          <View style={[styles.footer, { paddingHorizontal: horizontalPadding }]}>
            <Pressable
              accessibilityRole="button"
              style={styles.submitButton}
              onPress={submitScrapPost}
            >
              <Text style={styles.submitButtonText}>Submit scrap post</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      {dialog ? (
        <View style={styles.dialogBackdrop}>
          <Pressable style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} onPress={() => setDialog(null)} accessibilityLabel="Close message" />
          <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.dialogCard}>
            <View style={[styles.dialogIconWrap, dialog.tone === 'success' ? styles.dialogSuccess : dialog.tone === 'error' ? styles.dialogError : styles.dialogInfo]}>
              <Text style={styles.dialogIcon}>{dialog.tone === 'success' ? '✓' : dialog.tone === 'error' ? '!' : 'i'}</Text>
            </View>
            <Text style={styles.dialogTitle}>{dialog.title}</Text>
            <Text style={styles.dialogMessage}>{dialog.message}</Text>
            <Pressable
              accessibilityRole="button"
              style={styles.dialogButton}
              onPress={() => {
                const action = dialog.onConfirm;
                setDialog(null);
                action?.();
              }}
            >
              <Text style={styles.dialogButtonText}>{dialog.onConfirm ? 'Continue' : 'Got it'}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7FAF6' },
  flex: { flex: 1 },
  page: { flex: 1, width: '100%', alignSelf: 'center' },
  header: {
    minHeight: 58,
    paddingTop: Platform.OS === 'android' ? 6 : 4,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logo: { color: '#087A50', fontSize: 22, fontWeight: '900' },
  brandName: { color: '#075C43', fontSize: 18, fontWeight: '900', letterSpacing: -0.4 },
  sellerBadge: {
    minHeight: 32,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: '#DDF078',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sellerBadgeText: { color: '#174D36', fontSize: 10, fontWeight: '900', letterSpacing: 0.4 },
  sellerBadgeIcon: { color: '#174D36', fontSize: 12, fontWeight: '900' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, marginTop: 11, marginBottom: 16 },
  backButton: { width: 27, minHeight: 34, alignItems: 'center', justifyContent: 'center' },
  backArrow: { color: '#075C43', fontSize: 31, lineHeight: 33, fontWeight: '400' },
  titleContent: { flex: 1, paddingTop: 1 },
  title: { color: '#102B20', fontSize: 20, fontWeight: '900', letterSpacing: -0.55 },
  subtitle: { color: '#68786E', fontSize: 11, lineHeight: 16, marginTop: 3, maxWidth: 560 },
  mapCard: {
    width: '100%',
    borderRadius: 18,
    backgroundColor: '#E7F0E7',
    borderWidth: 1,
    borderColor: '#D9E6D9',
    overflow: 'hidden',
    marginBottom: 18,
  },
  mapOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  mapLoading: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 24,
    backgroundColor: '#F1F5EF',
  },
  mapLoadingText: {
    color: '#365744',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  mapSearchRow: {
    position: 'absolute', zIndex: 5, top: 11, left: 11, right: 11,
    flexDirection: 'row', alignItems: 'center', gap: 7,
  },
  mapSearchInput: {
    flex: 1, minHeight: 42, backgroundColor: '#FFFFFF', borderRadius: 11,
    paddingHorizontal: 13, paddingVertical: Platform.OS === 'ios' ? 10 : 7,
    fontSize: 12, color: '#173E2D', borderWidth: 1, borderColor: '#E0E8E0',
    shadowColor: '#102B20', shadowOpacity: 0.10, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  searchButton: {
    width: 42, height: 42, borderRadius: 11, backgroundColor: '#075C43',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#102B20', shadowOpacity: 0.14, shadowRadius: 5, shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  searchButtonText: { color: '#FFFFFF', fontSize: 25, lineHeight: 27, fontWeight: '700' },
  // Zomato-inspired red location marker with a white centre and pointed tip.
  // The annotation is bottom-anchored so the tip marks the selected coordinate.
  zomatoPinWrap: {
    width: 52,
    height: 64,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  zomatoPinTail: {
    position: 'absolute',
    bottom: 7,
    width: 20,
    height: 20,
    backgroundColor: '#E23744',
    transform: [{ rotate: '45deg' }],
    borderBottomRightRadius: 4,
    elevation: 6,
  },
  zomatoPinHead: {
    position: 'absolute',
    top: 0,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E23744',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#202020',
    shadowOpacity: 0.30,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },
  zomatoPinInner: {
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zomatoPinCenter: {
    color: '#E23744',
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 16,
  },
  mapBottomControls: {
    position: 'absolute', left: 11, right: 11, bottom: 11, gap: 8,
  },
  saveAddressButton: {
    alignSelf: 'stretch',
    width: '100%',
    minHeight: 50,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: -5,
    marginBottom: 16,
    backgroundColor: '#075C43',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#102B20',
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  saveAddressButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
  currentLocationButton: {
    minHeight: 42, borderRadius: 22, backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E1EAE0', alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 8, paddingHorizontal: 14,
    shadowColor: '#102B20', shadowOpacity: 0.10, shadowRadius: 5, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  currentLocationIcon: { color: '#075C43', fontSize: 19, lineHeight: 20, fontWeight: '900' },
  currentLocationText: { color: '#075C43', fontSize: 11, fontWeight: '900' },
  actionDisabled: { opacity: 0.72 },
  addressEyebrow: {
    color: '#075C43', fontSize: 9, fontWeight: '900', letterSpacing: 0.75,
    marginBottom: 13,
  },
  fieldGroup: { marginBottom: 13 },
  fieldLabel: { color: '#203F2F', fontSize: 11, fontWeight: '800', marginBottom: 6 },
  requiredMark: { color: '#C84B42' },
  input: {
    width: '100%', minHeight: 46, borderRadius: 11, borderWidth: 1,
    borderColor: '#DCE6DC', backgroundColor: '#FFFFFF', paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 9, color: '#173E2D', fontSize: 12,
  },
  helperText: { color: '#7B8B80', fontSize: 9, lineHeight: 14, marginTop: 1 },
  footer: {
    paddingTop: 9, paddingBottom: Platform.OS === 'ios' ? 18 : 12,
    backgroundColor: '#F7FAF6', borderTopWidth: 1, borderTopColor: '#E7EEE6',
  },
  submitButton: {
    width: '100%', minHeight: 52, borderRadius: 12, backgroundColor: '#075C43',
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.1,
  },

  dialogBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 1000,
    backgroundColor: 'rgba(10, 28, 19, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 22,
    alignItems: 'center',
    shadowColor: '#102B20',
    shadowOpacity: 0.2,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 16,
  },
  dialogIconWrap: {
    width: 58, height: 58, borderRadius: 29,
    alignItems: 'center', justifyContent: 'center', marginBottom: 15,
  },
  dialogSuccess: { backgroundColor: '#E5F6EC' },
  dialogError: { backgroundColor: '#FDEBEC' },
  dialogInfo: { backgroundColor: '#EAF3EF' },
  dialogIcon: { fontSize: 28, lineHeight: 32, fontWeight: '900', color: '#075C43' },
  dialogTitle: { color: '#142D21', fontSize: 19, lineHeight: 25, fontWeight: '900', textAlign: 'center' },
  dialogMessage: { color: '#66766C', fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 9 },
  dialogButton: {
    width: '100%', minHeight: 48, borderRadius: 14,
    backgroundColor: '#075C43', alignItems: 'center', justifyContent: 'center',
    marginTop: 22, paddingHorizontal: 16,
  },
  dialogButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
});
