
import { VideoView, useVideoPlayer } from 'expo-video';
import { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { saveScrapPostDraft } from '@/context/scrap-post-draft';

const categories = ['Metal', 'Paper', 'Plastic', 'E-waste', 'Other'];

const subcategories: Record<string, string[]> = {
  Metal: ['Iron', 'Copper', 'Aluminium', 'Steel', 'Brass'],
  Paper: ['A4 Sheet', 'Notebook', 'Newspaper', 'Cardboard'],
  Plastic: ['PET Bottles', 'HDPE', 'PVC', 'Mixed Plastic'],
  'E-waste': ['Computers', 'Cables', 'Batteries', 'Electronics'],
};

const MAX_PHOTOS = 10;
const MAX_VIDEO_DURATION_MS = 30_000;
// Some device camera/codec metadata reports a tiny duration overrun for a
// recording stopped at exactly 30 seconds. Allow a small metadata tolerance.
const VIDEO_DURATION_METADATA_TOLERANCE_MS = 500;

function isVideoDurationAllowed(duration: number) {
  return duration <= MAX_VIDEO_DURATION_MS + VIDEO_DURATION_METADATA_TOLERANCE_MS;
}

function cleanDecimal(value: string) {
  const cleaned = value.replace(/[^\d.]/g, '');
  const dotIndex = cleaned.indexOf('.');

  if (dotIndex === -1) {
    return cleaned;
  }

  return (
    cleaned.slice(0, dotIndex + 1) +
    cleaned.slice(dotIndex + 1).replace(/\./g, '').slice(0, 2)
  );
}
function AttachedVideoPreview({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (player) => {
    player.loop = false;
  });

  return (
    <VideoView
      player={player}
      style={styles.videoPreview}
      nativeControls
      contentFit="contain"
    />
  );
}

function formatVideoDuration(durationMs: number) {
  const totalSeconds = Math.floor(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
export default function PostScrapScreen() {
  const router = useRouter();

  const [selectedCategories, setSelectedCategories] =
    useState<string[]>([]);

  const [selectedSubcategories, setSelectedSubcategories] =
    useState<string[]>([]);

  const [otherCategory, setOtherCategory] = useState('');
  const [otherSubcategory, setOtherSubcategory] = useState('');

  const [quantity, setQuantity] = useState('');
  const [expectedPrice, setExpectedPrice] = useState('');
  const [remarks, setRemarks] = useState('');

  const [photos, setPhotos] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [video, setVideo] =
    useState<ImagePicker.ImagePickerAsset | null>(null);
  const [previewPhoto, setPreviewPhoto] =
    useState<ImagePicker.ImagePickerAsset | null>(null);

  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const toggleCategory = (category: string) => {
    setSelectedCategories((current) => {
      const exists = current.includes(category);

      if (exists) {
        const next = current.filter((item) => item !== category);

        const removedSubcategories = subcategories[category] ?? [];

        setSelectedSubcategories((selected) =>
          selected.filter((item) => !removedSubcategories.includes(item))
        );

        return next;
      }

      return [...current, category];
    });
  };

  const toggleSubcategory = (subcategory: string) => {
    setSelectedSubcategories((current) =>
      current.includes(subcategory)
        ? current.filter((item) => item !== subcategory)
        : [...current, subcategory]
    );
  };

  // Select at least three scrap photos
  const pickPhotos = async () => {
    if (photos.length >= MAX_PHOTOS) {
      Alert.alert(
        'Photo limit reached',
        'You can attach a maximum of 10 photos.'
      );
      return;
    }

    try {
      setUploadingPhotos(true);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: MAX_PHOTOS - photos.length,
        quality: 0.8,
      });

      if (!result.canceled && result.assets) {
        setPhotos((current) => {
          const uniquePhotos = result.assets.filter(
            (asset) =>
              !current.some((photo) => photo.uri === asset.uri)
          );

          return [...current, ...uniquePhotos].slice(0, MAX_PHOTOS);
        });
      }
    } catch {
      Alert.alert('Gallery Error', 'Unable to select photos.');
    } finally {
      setUploadingPhotos(false);
    }
  };

  // Take a live photo using the phone camera
  const takePhoto = async () => {
    if (photos.length >= MAX_PHOTOS) {
      Alert.alert(
        'Photo limit reached',
        'You can attach a maximum of 10 photos.'
      );
      return;
    }

    try {
      setUploadingPhotos(true);

      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Camera Permission Required',
          'Please allow Scrapify to access your camera.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length) {
        setPhotos((current) =>
          [...current, ...result.assets].slice(0, MAX_PHOTOS)
        );
      }
    } catch {
      Alert.alert('Camera Error', 'Unable to capture photo.');
    } finally {
      setUploadingPhotos(false);
    }
  };
  // Record one optional video using the phone camera (maximum 30 seconds)
  const recordVideo = async () => {
    try {
      setUploadingVideo(true);

      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Camera Permission Required',
          'Please allow Scrapify to access your camera to record a video.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['videos'],
        allowsEditing: false,
        videoMaxDuration: 30, // Native camera limit (Android support depends on camera app).
        quality: 1,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const recordedVideo = result.assets[0];
      const duration = recordedVideo.duration;

      // Verify duration even though the camera is configured for 30 seconds.
      if (typeof duration !== 'number' || !Number.isFinite(duration)) {
        Alert.alert(
          'Video Duration Unavailable',
          'Scrapify could not verify the recorded video duration. Please record again.'
        );
        return;
      }

      if (!isVideoDurationAllowed(duration)) {
        Alert.alert(
          'Video Too Long',
          `Your recorded video is ${formatVideoDuration(duration)} long. Scrapify allows videos up to 30 seconds only. If your video is genuinely longer, please trim it and try again.`
        );
        return;
      }

      setVideo(recordedVideo);
    } catch {
      Alert.alert(
        'Camera Error',
        'Unable to record video. Please check camera and microphone permissions.'
      );
    } finally {
      setUploadingVideo(false);
    }
  };

  // Select one optional video from the gallery
  const pickVideo = async () => {
    try {
      setUploadingVideo(true);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        allowsMultipleSelection: false,
        quality: 1,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const selectedVideo = result.assets[0];

      // Expo ImagePicker returns video duration in milliseconds
      const duration = selectedVideo.duration;

      if (
        typeof duration !== 'number' ||
        !Number.isFinite(duration)
      ) {
        Alert.alert(
          'Video Duration Unavailable',
          'We could not verify this video duration. Please select another video.'
        );
        return;
      }

      if (!isVideoDurationAllowed(duration)) {
        Alert.alert(
          'Video Too Long',
          `Your selected video is ${formatVideoDuration(duration)} long.\n\nScrapify allows videos up to 30 seconds only. If your video is genuinely longer, please trim it and try again. Please select a shorter video.`
        );
        return;
      }

      setVideo(selectedVideo);

    } catch {
      Alert.alert(
        'Video Error',
        'Unable to select the video. Please try again.'
      );
    } finally {
      setUploadingVideo(false);
    }
  };

  const removePhoto = (uri: string) => {
    setPhotos((current) =>
      current.filter((photo) => photo.uri !== uri)
    );
  };

  // Ask for confirmation before deleting an attached photo.
  const confirmRemovePhoto = (uri: string) => {
    Alert.alert(
      'Delete photo?',
      'Are you sure you want to remove this photo from your scrap post?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: () => {
            removePhoto(uri);
            if (previewPhoto?.uri === uri) {
              setPreviewPhoto(null);
            }
          },
        },
      ]
    );
  };

  // Ask for confirmation before deleting the attached video.
  const confirmRemoveVideo = () => {
    Alert.alert(
      'Delete video?',
      'Are you sure you want to remove this video from your scrap post?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: () => setVideo(null),
        },
      ]
    );
  };

  const validateAndContinue = () => {
    if (selectedCategories.length === 0) {
      Alert.alert(
        'Category Required',
        'Please select at least one scrap category.'
      );
      return;
    }

    if (
      selectedCategories.includes('Other') &&
      !otherCategory.trim()
    ) {
      Alert.alert(
        'Category Required',
        'Please enter the name of your other category.'
      );
      return;
    }

    if (photos.length < 3) {
      Alert.alert(
        'Photos Required',
        `Please add at least 3 photos. You have added ${photos.length}.`
      );
      return;
    }

    if (photos.length > MAX_PHOTOS) {
      Alert.alert(
        'Photo Limit Exceeded',
        `You can attach a maximum of ${MAX_PHOTOS} photos.`
      );
      return;
    }

    if (
      video &&
      (typeof video.duration !== 'number' ||
        !Number.isFinite(video.duration) ||
        !isVideoDurationAllowed(video.duration))
    ) {
      Alert.alert(
        'Invalid Video',
        'Please attach a video that is 30 seconds or shorter.'
      );
      return;
    }

    // Keep the validated scrap details available to the pickup-address route.
    saveScrapPostDraft({
      categories: selectedCategories,
      subcategories: selectedSubcategories,
      otherCategory: otherCategory.trim(),
      otherSubcategory: otherSubcategory.trim(),
      quantity: quantity.trim(),
      expectedPrice: expectedPrice.trim(),
      remarks: remarks.trim(),
      photos,
      video,
    });

    router.push('/pickup-address' as any);
  };

  const renderCheckbox = (selected: boolean) => (
    <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
      {selected && <Text style={styles.checkmark}>✓</Text>}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <Text style={styles.logo}>♻</Text>
          <Text style={styles.brand}>SCRAPIFY</Text>
        </View>

        <View style={styles.sellerBadge}>
          <Text style={styles.sellerBadgeText}>SELLER</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Page Title */}
        <View style={styles.titleRow}>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.back}>‹</Text>
          </Pressable>

          <View style={styles.titleContent}>
            <Text style={styles.heading}>
              Give scrap a new value.
            </Text>
            <Text style={styles.subtitle}>
              Tell nearby buyers what you have. Add only the details you know.
            </Text>
          </View>
        </View>

        <Text style={styles.formEyebrow}>NEW SCRAP POST</Text>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Choose one or more categories <Text style={styles.required}>*</Text>
          </Text>

          <Text style={styles.helper}>
            Tick all materials included in this scrap lot.
          </Text>

          {categories.map((category) => {
            const selected = selectedCategories.includes(category);

            return (
              <Pressable
                key={category}
                style={[
                  styles.categoryOption,
                  selected && styles.categoryOptionSelected,
                ]}
                onPress={() => toggleCategory(category)}
              >
                {renderCheckbox(selected)}

                <Text style={styles.categoryText}>
                  {category}
                </Text>
              </Pressable>
            );
          })}

          {/* Custom category appears only when Other is selected */}
          {selectedCategories.includes('Other') && (
            <View style={styles.otherFields}>
              <Text style={styles.label}>
                Other category name <Text style={styles.required}>*</Text>
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter category name"
                placeholderTextColor="#A0AAA2"
                value={otherCategory}
                onChangeText={setOtherCategory}
                maxLength={60}
              />

              <Text style={[styles.label, styles.optionalLabel]}>
                Other subcategory (optional)
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter subcategory, if applicable"
                placeholderTextColor="#A0AAA2"
                value={otherSubcategory}
                onChangeText={setOtherSubcategory}
                maxLength={60}
              />
            </View>
          )}
        </View>

        {/* Subcategories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Select subcategories <Text style={styles.optional}>(Optional)</Text>
          </Text>

          {selectedCategories.filter((item) => item !== 'Other').length === 0 ? (
            <View style={styles.subcategoryPlaceholder}>
              <Text style={styles.placeholderText}>
                Select a category above to load its subcategories.
              </Text>
            </View>
          ) : (
            selectedCategories
              .filter((item) => item !== 'Other')
              .map((category) => (
                <View key={category} style={styles.subcategoryGroup}>
                  <Text style={styles.subcategoryHeading}>
                    {category}
                  </Text>

                  <View style={styles.subcategoryOptions}>
                    {(subcategories[category] ?? []).map((item) => {
                      const selected =
                        selectedSubcategories.includes(item);

                      return (
                        <Pressable
                          key={item}
                          style={styles.subcategoryOption}
                          onPress={() => toggleSubcategory(item)}
                        >
                          {renderCheckbox(selected)}
                          <Text style={styles.subcategoryText}>
                            {item}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))
          )}

          <Text style={styles.helper}>
            Subcategory selection is optional. You can continue without selecting one.
          </Text>
        </View>

        {/* Quantity */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Estimated quantity <Text style={styles.optional}>(Optional)</Text>
          </Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. 120.50"
            placeholderTextColor="#A0AAA2"
            keyboardType="decimal-pad"
            value={quantity}
            onChangeText={(value) => setQuantity(cleanDecimal(value))}
          />

          <Text style={styles.helper}>
            Numbers only, up to 2 decimal places. Quantity in kg.
          </Text>
        </View>

        {/* Expected Price */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Expected price <Text style={styles.optional}>(Optional)</Text>
          </Text>

          <TextInput
            style={styles.input}
            placeholder="₹ per kg"
            placeholderTextColor="#A0AAA2"
            keyboardType="decimal-pad"
            value={expectedPrice}
            onChangeText={(value) =>
              setExpectedPrice(cleanDecimal(value))
            }
          />

          <Text style={styles.helper}>
            Numbers only, up to 2 decimal places. This is indicative; final price is agreed after inspection.
          </Text>
        </View>

        {/* Remarks */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Remarks / full description <Text style={styles.optional}>(Optional)</Text>
          </Text>

          <TextInput
            style={[styles.input, styles.remarksInput]}
            placeholder="Describe material, condition, access, or anything buyers should know."
            placeholderTextColor="#A0AAA2"
            value={remarks}
            onChangeText={setRemarks}
            multiline
            textAlignVertical="top"
            maxLength={300}
          />

          <Text style={styles.characterCount}>
            {remarks.length}/300
          </Text>
        </View>

        {/* Photos */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Photos <Text style={styles.required}>* minimum 3, maximum 10</Text>
          </Text>

          <View style={styles.photoActions}>
            <Pressable
              style={[styles.mediaActionButton, uploadingPhotos && styles.disabledAction]}
              onPress={takePhoto}
              disabled={uploadingPhotos || photos.length >= MAX_PHOTOS}
            >
              <Text style={styles.mediaActionIcon}>📷</Text>
              <Text style={styles.mediaActionText}>Take Photo</Text>
            </Pressable>

            <Pressable
              style={[styles.mediaActionButton, uploadingPhotos && styles.disabledAction]}
              onPress={pickPhotos}
              disabled={uploadingPhotos || photos.length >= MAX_PHOTOS}
            >
              <Text style={styles.mediaActionIcon}>🖼</Text>
              <Text style={styles.mediaActionText}>
                {uploadingPhotos ? 'Opening...' : 'Gallery'}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.uploadCount}>
            {photos.length} / {MAX_PHOTOS} photos selected
          </Text>

          {photos.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.photoList}>
                {photos.map((photo, index) => (
                  <View key={photo.uri} style={styles.photoWrapper}>
                    <Pressable
                      onPress={() => setPreviewPhoto(photo)}
                      accessibilityRole="button"
                      accessibilityLabel={`Preview photo ${index + 1}`}
                    >
                      <Image
                        source={{ uri: photo.uri }}
                        style={styles.photoPreview}
                        resizeMode="cover"
                      />
                      <View style={styles.photoPreviewHint}>
                        <Text style={styles.photoPreviewHintText}>View</Text>
                      </View>
                    </Pressable>

                    <Pressable
                      style={styles.removePhoto}
                      onPress={() => confirmRemovePhoto(photo.uri)}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove photo ${index + 1}`}
                    >
                      <Text style={styles.removePhotoText}>×</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            </ScrollView>
          )}

          <Text style={styles.helper}>
            Take photos using your camera or select them from your gallery. Attach 3 to 10 photos. Tap × on any preview to remove it.
          </Text>
        </View>

        {/* Video */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Video <Text style={styles.optional}>(Optional · 1 video · up to 30 seconds)</Text>
          </Text>

          <View style={styles.photoActions}>
            <Pressable
              style={[styles.mediaActionButton, uploadingVideo && styles.disabledAction]}
              onPress={recordVideo}
              disabled={uploadingVideo}
            >
              <Text style={styles.mediaActionIcon}>🎥</Text>
              <Text style={styles.mediaActionText}>
                {uploadingVideo ? 'Opening...' : 'Record Video'}
              </Text>
            </Pressable>

            <Pressable
              style={[styles.mediaActionButton, uploadingVideo && styles.disabledAction]}
              onPress={pickVideo}
              disabled={uploadingVideo}
            >
              <Text style={styles.mediaActionIcon}>🖼</Text>
              <Text style={styles.mediaActionText}>
                {video ? 'Replace Video' : 'Gallery'}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.uploadCount}>
            {video ? '1 / 1 video selected' : 'No video selected'}
          </Text>

          {video && (
            <View style={styles.videoSelected}>
              <AttachedVideoPreview uri={video.uri} />

              <View style={styles.videoDetails}>
                <View style={styles.videoTextContainer}>
                  <Text style={styles.videoName} numberOfLines={2}>
                    {video.fileName || 'Selected video'}
                  </Text>
                  <Text style={styles.videoDuration}>
                    Duration: {formatVideoDuration(video.duration ?? 0)}
                  </Text>
                </View>

                <Pressable
                  style={styles.removeVideoButton}
                  onPress={confirmRemoveVideo}
                >
                  <Text style={styles.removeVideo}>Remove ×</Text>
                </Pressable>
              </View>
            </View>
          )}

          <Text style={styles.helper}>
            One video is optional. Maximum duration: 30 seconds. Videos longer than 30 seconds are not accepted.
          </Text>
        </View>
      </ScrollView>

      {/* Full-screen photo preview: tap a thumbnail to open it */}
      <Modal
        visible={previewPhoto !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setPreviewPhoto(null)}
      >
        <View style={styles.photoModalBackdrop}>
          <Pressable
            style={styles.photoModalClose}
            onPress={() => setPreviewPhoto(null)}
            accessibilityRole="button"
            accessibilityLabel="Close photo preview"
          >
            <Text style={styles.photoModalCloseText}>×</Text>
          </Pressable>

          {previewPhoto && (
            <Image
              source={{ uri: previewPhoto.uri }}
              style={styles.photoModalImage}
              resizeMode="contain"
            />
          )}

          {previewPhoto && (
            <Pressable
              style={styles.photoModalDelete}
              onPress={() => confirmRemovePhoto(previewPhoto.uri)}
            >
              <Text style={styles.photoModalDeleteText}>Remove this photo</Text>
            </Pressable>
          )}
        </View>
      </Modal>

      {/* Fixed Bottom Button */}
      <View style={styles.footer}>
        <Pressable
          style={styles.addressButton}
          onPress={validateAndContinue}
        >
          <Text style={styles.addressButtonText}>
            Choose pickup address →
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F8F2',
  },

  header: {
    paddingHorizontal: 17,
    paddingTop: 48,
    paddingBottom: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  logo: {
    fontSize: 23,
    color: '#087A50',
  },

  brand: {
    fontSize: 19,
    fontWeight: '900',
    color: '#087A50',
  },

  sellerBadge: {
    backgroundColor: '#DDF078',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },

  sellerBadgeText: {
    color: '#174D36',
    fontSize: 10,
    fontWeight: '900',
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingBottom: 28,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 10,
    marginBottom: 23,
    gap: 13,
  },

  back: {
    color: '#176B45',
    fontSize: 29,
    fontWeight: '700',
    marginTop: -5,
  },

  titleContent: {
    flex: 1,
  },

  heading: {
    color: '#173E2D',
    fontSize: 22,
    fontWeight: '900',
  },

  subtitle: {
    fontSize: 10,
    color: '#718078',
    marginTop: 4,
    lineHeight: 16,
  },

  formEyebrow: {
    color: '#087A50',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.3,
    marginBottom: 20,
  },

  section: {
    marginBottom: 19,
  },

  sectionTitle: {
    color: '#173E2D',
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 7,
  },

  required: {
    color: '#D7473F',
    fontWeight: '800',
  },

  optional: {
    color: '#89948B',
    fontSize: 10,
    fontWeight: '500',
  },

  helper: {
    color: '#89948B',
    fontSize: 9,
    lineHeight: 14,
    marginTop: 6,
  },

  categoryOption: {
    minHeight: 43,
    borderWidth: 1,
    borderColor: '#DCE6DC',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginTop: 5,
  },

  categoryOptionSelected: {
    borderColor: '#176B45',
    backgroundColor: '#EAF3EB',
  },

  checkbox: {
    width: 19,
    height: 19,
    borderWidth: 1.2,
    borderColor: '#AAB9AD',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },

  checkboxSelected: {
    backgroundColor: '#176B45',
    borderColor: '#176B45',
  },

  checkmark: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '900',
  },

  categoryText: {
    color: '#173E2D',
    fontSize: 11,
    fontWeight: '700',
  },

  otherFields: {
    marginTop: 13,
    padding: 13,
    backgroundColor: '#EAF3EB',
    borderRadius: 13,
  },

  label: {
    color: '#365744',
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 7,
  },

  optionalLabel: {
    marginTop: 15,
  },

  input: {
    minHeight: 46,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6DC',
    borderRadius: 11,
    paddingHorizontal: 12,
    fontSize: 11,
    color: '#173E2D',
  },

  subcategoryPlaceholder: {
    backgroundColor: '#EAF3EB',
    borderRadius: 11,
    padding: 13,
    marginTop: 5,
  },

  placeholderText: {
    color: '#89948B',
    fontSize: 10,
    fontStyle: 'italic',
  },

  subcategoryGroup: {
    backgroundColor: '#EAF3EB',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
  },

  subcategoryHeading: {
    color: '#176B45',
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 9,
  },

  subcategoryOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  subcategoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },

  subcategoryText: {
    color: '#365744',
    fontSize: 10,
    fontWeight: '600',
  },

  remarksInput: {
    minHeight: 83,
    paddingTop: 12,
  },

  characterCount: {
    color: '#89948B',
    textAlign: 'right',
    fontSize: 9,
    marginTop: 5,
  },

  uploadButton: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6DC',
    borderRadius: 11,
    paddingHorizontal: 11,
    gap: 10,
  },

  uploadIcon: {
    color: '#176B45',
    fontSize: 19,
    fontWeight: '800',
  },

  uploadText: {
    color: '#365744',
    fontSize: 11,
    fontWeight: '700',
    flex: 1,
  },

  uploadCount: {
    color: '#89948B',
    fontSize: 9,
  },

  photoActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 5,
  },

  mediaActionButton: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE6DC',
    borderRadius: 11,
  },

  disabledAction: {
    opacity: 0.55,
  },

  mediaActionIcon: {
    fontSize: 17,
  },

  mediaActionText: {
    color: '#176B45',
    fontSize: 11,
    fontWeight: '800',
  },

  photoList: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 12,
  },

  photoWrapper: {
    position: 'relative',
  },

  photoPreviewHint: {
    position: 'absolute',
    left: 5,
    right: 5,
    bottom: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    borderRadius: 6,
    paddingVertical: 3,
    alignItems: 'center',
  },

  photoPreviewHintText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },

  photoPreview: {
    width: 78,
    height: 78,
    borderRadius: 11,
    backgroundColor: '#E5ECE4',
  },

  removePhoto: {
    position: 'absolute',
    right: -5,
    top: -6,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: '#C4493F',
    alignItems: 'center',
    justifyContent: 'center',
  },

  removePhotoText: {
    color: '#FFFFFF',
    fontSize: 17,
    lineHeight: 20,
    fontWeight: '900',
  },

  videoSelected: {
    backgroundColor: '#EAF3EB',
    padding: 11,
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DCE6DC',
  },

  videoPreview: {
    width: '100%',
    height: 190,
    backgroundColor: '#17251D',
    borderRadius: 9,
    overflow: 'hidden',
  },

  videoDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },

  videoTextContainer: {
    flex: 1,
  },

  videoName: {
    color: '#176B45',
    fontSize: 11,
    fontWeight: '700',
  },

  videoDuration: {
    color: '#718078',
    fontSize: 10,
    marginTop: 5,
  },

  removeVideoButton: {
    backgroundColor: '#FCE9E7',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 9,
  },

  removeVideo: {
    color: '#C4493F',
    fontSize: 10,
    fontWeight: '800',
  },

  photoModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 30,
  },

  photoModalImage: {
    width: '100%',
    height: '78%',
  },

  photoModalClose: {
    position: 'absolute',
    top: 45,
    right: 22,
    zIndex: 2,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  photoModalCloseText: {
    color: '#FFFFFF',
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '700',
  },

  photoModalDelete: {
    marginTop: 18,
    backgroundColor: '#C4493F',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
  },

  photoModalDeleteText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },

  footer: {
    backgroundColor: '#F5F8F2',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#E6ECE4',
  },

  addressButton: {
    height: 52,
    backgroundColor: '#075C43',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  addressButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
});
