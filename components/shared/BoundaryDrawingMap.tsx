import {
  BoundaryDrawingPanel,
  MAP_TYPES,
} from "@/components/shared/BoundaryDrawingPanel";
import { MapHeader } from "@/components/shared/MapHeader";
import {
  BOUNDARY_COLOR,
  LOCATION_OFF_MESSAGE,
  LOCATION_OFF_TITLE,
  PERMISSION_DENIED_MESSAGE,
  PERMISSION_DENIED_TITLE,
  polygonAreaInSquareMeters,
} from "@/components/shared/utils";
import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, View } from "react-native";
import MapView, {
  LatLng,
  Marker,
  Polygon,
  PROVIDER_GOOGLE,
} from "react-native-maps";

export type BoundaryDrawingMapProps = {
  defaultVertices?: LatLng[];
  onExit: () => void;
  onDone: (vertices: LatLng[]) => void;
  title: string;
  /** Outer polygon the new boundary must stay inside (e.g. the farm, when
   * drawing one of its areas). Reference only — never edited here. */
  farmScope?: LatLng[];
  /** Boundaries already drawn inside `farmScope` that the new one must not
   * overlap (e.g. the farm's existing areas). Reference only. */
  defaultAreas?: LatLng[][];
};

const INITIAL_ZOOM = 17;

// Context, never the shape being edited: white for the farm and amber for its
// areas, both clear of BOUNDARY_COLOR (blue) and readable on the dark map.
const FARM_SCOPE_COLOR = "#ffffff";
const DEFAULT_AREA_COLOR = "#f59e0b";

export const BoundaryDrawingMap = ({
  defaultVertices = [],
  onExit,
  onDone,
  title,
  farmScope = [],
  defaultAreas = [],
}: BoundaryDrawingMapProps) => {
  const [vertices, setVertices] = useState<LatLng[]>(defaultVertices);
  const [pendingPoint, setPendingPoint] = useState<LatLng | null>(null);
  const [canShowUserLocation, setCanShowUserLocation] = useState(false);
  const [mapTypeIndex, setMapTypeIndex] = useState(0);

  const mapRef = useRef<MapView>(null);
  const mapType = MAP_TYPES[mapTypeIndex];
  const areaInSquareMeters = useMemo(
    () => polygonAreaInSquareMeters(vertices),
    [vertices],
  );

  const cycleMapType = () =>
    setMapTypeIndex((index) => (index + 1) % MAP_TYPES.length);

  // On open: check location is on and allowed, then show the blue dot and
  // move the camera to the farmer.
  useEffect(() => {
    const showUserLocation = async () => {
      // Location off: leave the map, so it rechecks when opened again.
      if (!(await Location.hasServicesEnabledAsync())) {
        Alert.alert(LOCATION_OFF_TITLE, LOCATION_OFF_MESSAGE, [
          { text: "OK", onPress: onExit },
        ]);
        return;
      }

      // Returns at once if already granted or blocked; asks otherwise.
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(PERMISSION_DENIED_TITLE, PERMISSION_DENIED_MESSAGE);
        return;
      }

      setCanShowUserLocation(true);
      try {
        const { coords } = await Location.getCurrentPositionAsync({});
        mapRef.current?.animateCamera({ center: coords, zoom: INITIAL_ZOOM });
      } catch {
        // No GPS fix: leave the camera where it is.
      }
    };

    showUserLocation();
    // Once, on open. `onExit` is an inline arrow in both callers, so listing
    // it would rerun this (and its alerts) on every parent render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConfirm = () => {
    if (!pendingPoint) return;
    setVertices((prev) => [...prev, pendingPoint]);
    setPendingPoint(null);
  };

  return (
    <View className="flex-1">
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        provider={PROVIDER_GOOGLE}
        mapType={mapType}
        showsUserLocation={canShowUserLocation}
        onLongPress={(e) => setPendingPoint(e.nativeEvent.coordinate)}
      >
        {farmScope.length >= 3 && (
          <Polygon
            coordinates={farmScope}
            strokeColor={FARM_SCOPE_COLOR}
            fillColor={`${FARM_SCOPE_COLOR}1a`}
            strokeWidth={3}
          />
        )}

        {defaultAreas.map((area, index) => (
          <Polygon
            key={index}
            coordinates={area}
            strokeColor={DEFAULT_AREA_COLOR}
            fillColor={`${DEFAULT_AREA_COLOR}40`}
            strokeWidth={2}
          />
        ))}

        {vertices.map((vertex, index) => (
          <Marker
            key={index}
            coordinate={vertex}
            title={`Point ${index + 1}`}
          />
        ))}
        {pendingPoint && (
          <Marker
            coordinate={pendingPoint}
            pinColor="orange"
            title="Unconfirmed"
          />
        )}
        {vertices.length >= 2 && (
          <Polygon
            coordinates={vertices}
            strokeColor={BOUNDARY_COLOR}
            fillColor={`${BOUNDARY_COLOR}40`}
            strokeWidth={2}
          />
        )}
      </MapView>

      <MapHeader title={title} onBack={onExit} />

      <BoundaryDrawingPanel
        mapType={mapType}
        onCycleMapType={cycleMapType}
        pointCount={vertices.length}
        areaInSquareMeters={areaInSquareMeters}
        canConfirm={!!pendingPoint}
        canFinish={vertices.length >= 3}
        onConfirm={handleConfirm}
        onReset={() => {
          setVertices([]);
          setPendingPoint(null);
        }}
        onDone={() => {
          onDone(vertices);
        }}
      />
    </View>
  );
};
