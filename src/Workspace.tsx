import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
export type Props = { origin: string; onClose: () => void };
export default function Workspace({ origin, onClose }: Props) {
  return <View style={s.frame}>
    <Text accessibilityRole="header" style={s.title}>Use the native app</Text>
    <Text style={s.body}>This browser preview checks setup. Expo Go or a native build is needed for the embedded Paperclip view.</Text>
    <Text style={s.body} selectable>{origin}</Text>
    <Pressable accessibilityRole="button" style={s.button} onPress={() => void Linking.openURL(origin).catch(() => {})}>
      <Text style={s.label}>Open in browser</Text>
    </Pressable>
    <Pressable accessibilityRole="button" style={s.button} onPress={onClose}><Text style={s.label}>Change server</Text></Pressable>
  </View>;
}
const s = StyleSheet.create({
  frame:{padding:24,gap:16,flex:1,justifyContent:'center',alignSelf:'center',width:'100%',maxWidth:500},
  title:{fontSize:28,fontWeight:'700',color:'#F5F4FF'}, body:{color:'#CACBE2',fontSize:16,lineHeight:23},
  button:{padding:14,borderRadius:12,backgroundColor:'#27284A'},label:{color:'#F5F4FF',fontWeight:'600'}
});
