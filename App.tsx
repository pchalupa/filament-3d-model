import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import {
  Animator,
  Camera,
  DefaultLight,
  FilamentScene,
  FilamentView,
  Model,
  useCameraManipulator,
} from 'react-native-filament';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-worklets-core';

export const MaleModel = () => (
  <Model source={require('./assets/models/male.glb')}>
    <Animator animationIndex={0} />
  </Model>
);

const Scene = () => {
  const cameraManipulator = useCameraManipulator({
    orbitHomePosition: [0, 1, 3],
    // Changing this to [0, 0, 0] solves the problem
    targetPosition: [0, 1, 0],
    orbitSpeed: [0.003, 0.003],
  });

  const panGesture = Gesture.Pan()
    .onBegin((event) => cameraManipulator?.grabBegin(event.translationX, 0, false))
    .onUpdate((event) => cameraManipulator?.grabUpdate(event.translationX, 0))
    .onEnd(() => cameraManipulator?.grabEnd())
    .maxPointers(1);

  const previousScale = useSharedValue(1);
  const scaleMultiplier = 100;
  const pinchGesture = Gesture.Pinch()
    .onBegin(({ scale }) => (previousScale.value = scale))
    .onUpdate(({ scale, focalX, focalY }) => {
      const delta = scale - previousScale.value;

      cameraManipulator?.scroll(focalX, focalY, -delta * scaleMultiplier);
      previousScale.value = scale;
    });

  const combinedGesture = Gesture.Race(pinchGesture, panGesture);

  return (
    <GestureDetector gesture={combinedGesture}>
      <FilamentView style={{ flex: 1 }}>
        <DefaultLight />
        <MaleModel />
        <Camera cameraManipulator={cameraManipulator} near={0.001} />
      </FilamentView>
    </GestureDetector>
  );
};

export const ModelViewer = () => (
  <FilamentScene>
    <Scene />
  </FilamentScene>
);


export default function App() {
  return (
    <GestureHandlerRootView>
      <View style={styles.container}>
        <ModelViewer />
        <StatusBar style="auto" />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
