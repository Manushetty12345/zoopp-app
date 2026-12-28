// App-wide font: Poppins.
//
// Every <Text> and <TextInput> gets `fontFamily: 'Poppins'` as its first style,
// so screens don't need to set it. A screen that sets its own fontFamily still
// wins, because its style comes after this default.
//
// The font files live in android/app/src/main/res/font (registered in
// MainApplication.kt). fontWeight 400–900 each map to their own Poppins file.
import { Text, TextInput } from 'react-native';

export const FONT_FAMILY = 'Poppins';

const defaultFont = { fontFamily: FONT_FAMILY };

function withDefaultFont(component: any) {
  const originalRender = component?.render;
  if (typeof originalRender !== 'function' || component.__hasDefaultFont) {
    return;
  }
  component.render = function render(props: any, ref: any) {
    return originalRender.call(this, { ...props, style: [defaultFont, props.style] }, ref);
  };
  component.__hasDefaultFont = true;
}

withDefaultFont(Text);
withDefaultFont(TextInput);
