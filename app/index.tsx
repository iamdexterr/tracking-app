import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import Geolocation from "@react-native-community/geolocation";
import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import MapView, { Marker, Polyline } from "react-native-maps";
import { SafeAreaProvider } from "react-native-safe-area-context";

Geolocation.setRNConfiguration({
  skipPermissionRequests: false,
  authorizationLevel: "always",
  enableBackgroundLocationUpdates: true,
  locationProvider: "auto",
});

export default function HomeScreen() {
  const [useCoordinates, setUseCoordinates] = useState({
    latitude: 0,
    longitude: 0,
  });
  const [watchId, setWatchId] = useState<number | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<
    { latitude: number; longitude: number }[]
  >([]);
  const [error, setError] = useState<null | string>(null);

  const mapRef = useRef<MapView>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);

  const handleSheetChanges = useCallback((index: number) => {
    bottomSheetRef.current?.snapToIndex(index);
  }, []);

  const getLocation = async () => {
    // Ask for permission on Android manually
    // if (Platform.OS === "android") {
    //   const granted = await PermissionsAndroid.request(
    //     PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    //     {
    //       title: "Location Permission",
    //       message: "We need your location to show your position on the map.",
    //       buttonNeutral: "Ask Me Later",
    //       buttonNegative: "Cancel",
    //       buttonPositive: "OK",
    //     }
    //   );
    //   if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
    //     setError("Location permission denied");
    //     return;
    //   }
    // }
    Geolocation.requestAuthorization(
      () => {},
      () => {}
    );

    // Get current position
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUseCoordinates({ latitude, longitude });
        console.log("Current position:", latitude, longitude);
      },
      (error) => {
        setError(error.message);
        console.log(error);
      },
      { enableHighAccuracy: true, maximumAge: 0 }
    );

    const res = Geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setRouteCoordinates((prev) => [...prev, { latitude, longitude }]);
        mapRef.current?.animateCamera(
          {
            center: { latitude, longitude },
          },
          { duration: 1000 }
        );
        console.log("Current position:", latitude, longitude);
      },
      () => {
        console.log("Error getting location:", error);
      },
      {
        interval: 2000,
        maximumAge: 0,
        enableHighAccuracy: true,
        distanceFilter: 0,
        useSignificantChanges: false,
      }
    );
    setWatchId(Number(res));
  };

  useEffect(() => {
    getLocation();
  }, []);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider style={{ flex: 1 }}>
        <MapView
          ref={mapRef}
          provider="google"
          style={styles.map}
          zoomControlEnabled={true}
          showsCompass={true}
          showsUserLocation={true}
          initialRegion={{
            latitude: 28.5202679,
            longitude: 77.2024958,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
        >
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#2d63de" // fallback for when `strokeColors` is not supported by the map-provider
            strokeWidth={6}
            lineCap="round"
            lineJoin="round"
          />

          <Marker
            coordinate={{ latitude: 28.5202679, longitude: 77.2024958 }}
            title="restaurant"
            pinColor="red"
          />
          <Marker
            coordinate={{ latitude: 28.5283656, longitude: 77.2045945 }}
            title="driver"
            pinColor="green"
          />
          <Marker
            coordinate={{ latitude: 28.5345874, longitude: 77.2118641 }}
            title="customer"
            pinColor="blue"
          />

          {useCoordinates.latitude && (
            <Marker
              coordinate={useCoordinates}
              title="current location"
              pinColor="orange"
              onPress={() => handleSheetChanges(0)}
            />
          )}
        </MapView>
        <BottomSheet
          snapPoints={["40%", "70%"]}
          ref={bottomSheetRef}
          enablePanDownToClose={true}
          onChange={handleSheetChanges}
          index={-1}
        >
          <BottomSheetView style={styles.contentContainer}>
            <Text>Awesome 🎉</Text>
            <Text>Latitude : {useCoordinates.latitude}</Text>
            <Text>Longitude : {useCoordinates.longitude}</Text>
          </BottomSheetView>
        </BottomSheet>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  map: {
    width: "100%",
    height: "100%",
  },
  contentContainer: {
    flex: 1,
    padding: 36,
    alignItems: "center",
  },
});
