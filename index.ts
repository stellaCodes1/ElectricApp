import { registerRootComponent } from 'expo';
import { LogBox } from 'react-native';

import App from './App';

// Suppress DateTimePicker dismiss errors (known issue with @react-native-community/datetimepicker)
if (LogBox && LogBox.ignoreLogs) {
  try {
    LogBox.ignoreLogs([
      'Cannot read property \'dismiss\' of undefined',
      'TypeError: Cannot read property \'dismiss\' of undefined',
    ]);
  } catch (e) {
    // Ignore if LogBox is not available
  }
}

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
