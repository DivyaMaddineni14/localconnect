import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import MapView from 'react-native-maps';
import type { LatLng, Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Action, Card, styles } from '@/features/customer-services/ui';
import { colors, radius, spacing } from '@/theme';

type Address = {
  addressLine: string;
  locality: string;
  city: string;
  mandal: string;
  district: string;
  region: string;
  postalCode: string;
  formattedAddress?: string;
};

type LocationState = { city: string; status: 'idle' | 'loading' | 'ready' | 'error'; error?: string; address?: Address; point?: LatLng };

let state: LocationState = { city: '', status: 'idle' };
let requestVersion = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function getLocation() {
  return state;
}

function publish(nextState: LocationState) {
  state = nextState;
  for (const listener of listeners) listener();
}

export function useServiceCity(fallback = '') {
  return useSyncExternalStore(subscribe, getLocation, getLocation).city || fallback;
}

export function setServiceCity(city: string) {
  const selectedCity = city.trim();
  if (!selectedCity) return;
  requestVersion += 1;
  publish({ ...state, city: selectedCity, status: 'ready', error: undefined });
}

export function matchesCity(coverageCity: string, customerCity: string) {
  return coverageCity.trim().toLowerCase() === customerCity.trim().toLowerCase();
}

const indiaRegion: Region = { latitude: 22.5, longitude: 79, latitudeDelta: 28, longitudeDelta: 28 };

function streetRegion(point: LatLng): Region {
  return { ...point, latitudeDelta: 0.01, longitudeDelta: 0.01 };
}

async function getCurrentPoint(): Promise<LatLng> {
  if (!(await Location.hasServicesEnabledAsync())) throw new Error('Turn on location services to find your current position.');
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) throw new Error('Location access is off. You can still choose a spot on the map.');
  const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return { latitude: coords.latitude, longitude: coords.longitude };
}

async function resolveAddress(point: LatLng): Promise<Address | undefined> {
  if (Platform.OS === 'android' && !(await Location.getForegroundPermissionsAsync()).granted) return;
  const [result] = await Location.reverseGeocodeAsync(point);
  if (!result) return;
  return {
    addressLine: [result.streetNumber, result.street].filter(Boolean).join(' ') || result.name?.trim() || '',
    locality: result.district?.trim() || '',
    city: result.city?.trim() || '',
    mandal: '',
    district: result.subregion?.trim() || '',
    region: result.region?.trim() || '',
    postalCode: result.postalCode?.trim() || '',
    formattedAddress: result.formattedAddress?.trim(),
  };
}

async function detectCurrentAddress() {
  const version = ++requestVersion;
  publish({ ...state, status: 'loading' });
  let point: LatLng | undefined;
  try {
    point = await getCurrentPoint();
    const address = await resolveAddress(point);
    if (version !== requestVersion) return;
    if (address?.city) {
      publish({ city: address.city, status: 'ready', address, point });
    } else {
      publish({ ...state, point, status: 'error', error: 'Open the map to confirm your address.' });
    }
  } catch {
    if (version === requestVersion) {
      publish({ ...state, point, status: 'error', error: 'Open the map to choose your location.' });
    }
  }
}

export default function LocationPicker({ city }: { city: string }) {
  const location = useSyncExternalStore(subscribe, getLocation, getLocation);
  const map = useRef<MapView>(null);
  const task = useRef(0);
  const [opened, setOpened] = useState(false);
  const [region, setRegion] = useState<Region>(indiaRegion);
  const [moving, setMoving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState<Address>();
  const [pin, setPin] = useState<LatLng>();

  useEffect(() => {
    if (!city && getLocation().status === 'idle') void detectCurrentAddress();
  }, [city]);

  const address = location.address;
  const summary = address?.formattedAddress || (address
    ? [...new Set([address.addressLine, address.locality, address.city, address.region, address.postalCode].filter(Boolean))].join(', ')
    : '');

  function openMap() {
    setRegion(location.point ? streetRegion(location.point) : indiaRegion);
    setMoving(false);
    setError('');
    setOpened(true);
  }

  function closeMap() {
    task.current += 1;
    setBusy(false);
    setMoving(false);
    setDraft(undefined);
    setPin(undefined);
    setError('');
    setOpened(false);
  }

  async function centerOnCurrentPosition() {
    if (busy) return;
    const token = ++task.current;
    setBusy(true);
    setError('');
    try {
      const next = streetRegion(await getCurrentPoint());
      if (token === task.current) {
        setRegion(next);
        map.current?.animateToRegion(next, 300);
      }
    } catch (failure) {
      if (token === task.current) setError(failure instanceof Error ? failure.message : 'Current position is unavailable.');
    } finally {
      if (token === task.current) setBusy(false);
    }
  }

  async function confirmPin() {
    if (busy || moving) return;
    if (region.latitudeDelta > 0.08 || region.longitudeDelta > 0.08) {
      setError('Zoom in and place the pin on the service address.');
      return;
    }
    const token = ++task.current;
    const point = { latitude: region.latitude, longitude: region.longitude };
    setBusy(true);
    setError('');
    let result: Address | undefined;
    try {
      result = await resolveAddress(point);
    } catch {
      // The customer can confirm address fields when reverse geocoding is unavailable.
    } finally {
      if (token === task.current) {
        setPin(point);
        setDraft(result ?? {
          addressLine: '', locality: '', city: '', mandal: '', district: '', region: '', postalCode: '',
        });
        setBusy(false);
      }
    }
  }

  function saveAddress() {
    if (!draft || !pin) return;
    const selectedCity = draft.city.trim();
    const postalCode = draft.postalCode.trim();
    if (!selectedCity) {
      setError('Enter the village, town or city at this pin.');
      return;
    }
    if (postalCode && !/^[1-9]\d{5}$/.test(postalCode)) {
      setError('Enter a valid 6-digit Indian PIN code.');
      return;
    }
    requestVersion += 1;
    publish({ city: selectedCity, status: 'ready', address: { ...draft, city: selectedCity, postalCode }, point: pin });
    closeMap();
  }

  function changeField(key: 'addressLine' | 'city' | 'mandal' | 'district' | 'postalCode', value: string) {
    setDraft(previous => previous ? { ...previous, [key]: value, formattedAddress: undefined } : previous);
    setError('');
  }

  return (
    <Card style={pickerStyles.card}>
      <View style={pickerStyles.row}>
        <View style={pickerStyles.icon}>
          <Ionicons name="location-outline" size={22} color={colors.brand} />
        </View>
        <View style={pickerStyles.summary}>
          <Text style={pickerStyles.label}>Service location</Text>
          <Text style={styles.heading} accessibilityLiveRegion="polite">
            {city || (location.status === 'loading' ? 'Finding your address…' : 'Select on map')}
          </Text>
        </View>
        <Pressable onPress={openMap} accessibilityRole="button" accessibilityLabel="Choose service location on Google Maps" style={pickerStyles.change}>
          <Text style={pickerStyles.changeText}>{city ? 'Change' : 'Open map'}</Text>
        </Pressable>
      </View>
      {summary ? <Text style={styles.body}>{summary}</Text> : null}
      {address ? <Text style={pickerStyles.label}>
        {[address.mandal && `Mandal: ${address.mandal}`, address.district && `District: ${address.district}`, address.postalCode && `PIN: ${address.postalCode}`].filter(Boolean).join('  ·  ')}
      </Text> : null}
      {!city && location.error ? <Text style={styles.body}>{location.error}</Text> : null}

      <Modal visible={opened} animationType="slide" presentationStyle="fullScreen" onRequestClose={closeMap}>
        <SafeAreaView style={pickerStyles.screen}>
          <KeyboardAvoidingView style={pickerStyles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={pickerStyles.header}>
              <Text accessibilityRole="header" style={[styles.heading, pickerStyles.summary]}>{draft ? 'Review service address' : 'Select service location'}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close map" style={pickerStyles.icon} onPress={closeMap}>
                <Ionicons name="close" size={24} color={colors.brand} />
              </Pressable>
            </View>
            {opened && !draft ? (
              <>
                <View style={pickerStyles.flex}>
                  <MapView
                    ref={map}
                    style={StyleSheet.absoluteFill}
                    initialRegion={region}
                    onRegionChange={() => setMoving(true)}
                    onRegionChangeComplete={next => { setRegion(next); setMoving(false); }}
                  />
                  <View pointerEvents="none" style={pickerStyles.pinOverlay}>
                    <Ionicons name="location" size={42} color={colors.brand} style={pickerStyles.pin} />
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel="Center map on current location" disabled={busy}
                    style={pickerStyles.currentPosition} onPress={centerOnCurrentPosition}>
                    <Ionicons name="locate-outline" size={24} color={colors.brand} />
                  </Pressable>
                </View>
                <View style={pickerStyles.footer}>
                  <Text style={styles.body}>Move the map until the pin is over the service address.</Text>
                  {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
                  {busy ? <ActivityIndicator color={colors.brand} /> : (
                    <Action label={moving ? 'Moving pin…' : 'Confirm pin'} onPress={confirmPin} />
                  )}
                </View>
              </>
            ) : null}
            {draft ? (
              <>
                <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={pickerStyles.form}>
                  {draft.formattedAddress ? <Text style={styles.body}>{draft.formattedAddress}</Text> : null}
                  {([
                    ['addressLine', 'House / flat and street'],
                    ['city', 'Village, town or city'],
                    ['mandal', 'Mandal / taluk'],
                    ['district', 'District'],
                    ['postalCode', 'PIN code'],
                  ] as const).map(([key, label]) => (
                    <View key={key} style={pickerStyles.field}>
                      <Text style={pickerStyles.label}>{label}</Text>
                      <TextInput accessibilityLabel={label} style={styles.input} value={draft[key]}
                        keyboardType={key === 'postalCode' ? 'number-pad' : 'default'}
                        maxLength={key === 'postalCode' ? 6 : 150} onChangeText={value => changeField(key, value)} />
                    </View>
                  ))}
                  {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
                </ScrollView>
                <View style={pickerStyles.footer}>
                  <Action label="Use this address" onPress={saveAddress} />
                  <Action label="Adjust pin" secondary onPress={() => {
                    setMoving(false);
                    setError('');
                    setDraft(undefined);
                  }} />
                </View>
              </>
            ) : null}
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </Card>
  );
}

const pickerStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  flex: { flex: 1 },
  card: { padding: spacing.md, gap: spacing.sm },
  header: { padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  summary: { flex: 1, gap: 3 },
  label: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1EEFF', borderRadius: radius.md },
  change: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.sm, backgroundColor: '#F1EEFF', borderRadius: radius.md },
  changeText: { fontSize: 13, fontWeight: '700', color: colors.brand },
  pinOverlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  pin: { transform: [{ translateY: -21 }] },
  currentPosition: { position: 'absolute', right: spacing.md, bottom: spacing.md, backgroundColor: '#FFFFFF', borderRadius: radius.md, padding: 12, elevation: 3 },
  footer: { padding: spacing.md, gap: spacing.sm },
  form: { padding: spacing.md, gap: spacing.md },
  field: { gap: spacing.xs },
});