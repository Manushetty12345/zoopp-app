import './src/theme/fonts'; // app-wide Poppins font (must load first)
import {AppRegistry} from 'react-native';
import App from './src/App';
import {name as appName} from './app.json';

AppRegistry.registerComponent(appName, () => App);
