import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Workspace from './src/Workspace';
import { normalizeOrigin } from './src/navigation';

const KEY = 'pocket-board.server-url.v1';
export default function App() {
  const [input, setInput] = useState('');
  const [origin, setOrigin] = useState('');
  const [error, setError] = useState('');
  const [storageHint, setStorageHint] = useState('');
  useEffect(() => {
    let mounted=true;
    AsyncStorage.getItem(KEY).then(value => {
      if (value && mounted) {
        try { setInput(current => current || normalizeOrigin(value)); } catch { /* discard invalid saved values */ }
      }
    }).catch(() => {});
    return () => { mounted=false; };
  }, []);
  function connect() {
    setError('');
    try {
      const address=normalizeOrigin(input);
      setInput(address);
      setOrigin(address);
      AsyncStorage.setItem(KEY,address).catch(() => setStorageHint('The address couldn’t be saved on this device.'));
    } catch (problem) { setError(problem instanceof Error ? problem.message : 'Invalid server address.'); }
  }
  return <SafeAreaProvider><SafeAreaView style={styles.safe}><StatusBar barStyle="light-content" />
    {origin ? <Workspace key={origin} origin={origin} onClose={() => setOrigin('')} /> :
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS==='ios'?'padding':undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
          <View style={styles.card}>
            <Text style={styles.kicker}>PIXXMO OPEN SOURCE · UNOFFICIAL COMPANION</Text>
            <Text accessibilityRole="header" style={styles.title}>Pocket Board</Text>
            <Text style={styles.body}>Your Paperclip workspace, on your phone. Connect to your existing server and sign in there.</Text>
            <Text style={styles.label}>Server address</Text>
            <TextInput accessibilityLabel="Server address" value={input} onChangeText={value => { setInput(value); setError(''); }}
              autoCapitalize="none" autoCorrect={false} keyboardType="url" returnKeyType="go" onSubmitEditing={connect}
              placeholder="https://paperclip.example.com" placeholderTextColor="#A6A8C4" style={styles.input} />
            {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
            <Pressable accessibilityRole="button" style={({pressed})=>[styles.button,pressed&&{opacity:.85}]} onPress={connect}>
              <Text style={styles.buttonText}>Connect</Text>
            </Pressable>
            <Text style={styles.hint}>Use authenticated HTTPS on a server your phone can reach. The app saves only this address; Paperclip handles sign-in and session cookies.</Text>
            {!!storageHint && <Text style={styles.hint}>{storageHint}</Text>}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>}
  </SafeAreaView></SafeAreaProvider>;
}
const styles=StyleSheet.create({
  safe:{flex:1,backgroundColor:'#111224'},scroll:{flexGrow:1,padding:20,justifyContent:'center'},
  card:{maxWidth:500,width:'100%',alignSelf:'center',padding:22,gap:14,borderRadius:24,borderWidth:1,borderColor:'#343552',backgroundColor:'#1B1C36'},
  kicker:{color:'#BFB4FF',fontWeight:'700',fontSize:11,letterSpacing:1.4},
  title:{fontSize:38,color:'#F5F4FF',fontWeight:'800',letterSpacing:-1},
  body:{fontSize:16,lineHeight:24,color:'#CACBE2'},label:{color:'#F5F4FF',fontWeight:'700',fontSize:14,marginTop:6},
  input:{color:'#F5F4FF',backgroundColor:'#111224',borderColor:'#57587E',borderWidth:1,borderRadius:12,padding:13,fontSize:16,minHeight:52},
  button:{minHeight:48,justifyContent:'center',alignItems:'center',backgroundColor:'#BFB4FF',borderRadius:12},
  buttonText:{color:'#171329',fontWeight:'800',fontSize:16},
  hint:{color:'#B7BAD6',fontSize:13,lineHeight:20},error:{color:'#FFC2CA',fontSize:14}
});
