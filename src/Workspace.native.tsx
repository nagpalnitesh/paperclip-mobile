import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import WebView from 'react-native-webview';
import { isWorkspaceNavigation } from './navigation';
type Props = { origin: string; onClose: () => void };

export default function Workspace({ origin, onClose }: Props) {
  const ref = useRef<WebView>(null);
  const [url, setUrl] = useState(origin);
  const [version, setVersion] = useState(0);
  const [back, setBack] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const current = useRef(origin);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!back) return false;
      ref.current?.goBack();
      return true;
    });
    return () => sub.remove();
  }, [back]);
  function retry() {
    current.current = origin;
    setUrl(origin);
    setError('');
    setNotice('');
    setLoading(true);
    setBack(false);
    setVersion(v => v + 1);
  }
  const reject = () => setNotice('A link left this server and was blocked. For external sign-in, open Paperclip in your browser.');
  return <View style={s.frame}>
    <View style={s.header}>
      <Text numberOfLines={1} style={s.address}>{origin.slice(8)}</Text>
      <View style={s.actions}>
        <Action label="Back" disabled={!back} onPress={() => ref.current?.goBack()} />
        <Action label="Reload" onPress={() => error ? retry() : ref.current?.reload()} />
        <Action label="Server" onPress={onClose} />
      </View>
    </View>
    {!!notice && <View style={s.notice}><Text style={s.copy} accessibilityLiveRegion="polite">{notice}</Text>
      <Action label="Dismiss" onPress={() => setNotice('')} />
      <Action label="Open in browser" onPress={() => void Linking.openURL(origin).catch(() => setNotice('Could not open the browser.'))} />
    </View>}
    {!!error ? <View style={s.empty}><Text accessibilityRole="header" style={s.title}>Couldn’t open Paperclip</Text><Text style={s.copy}>{error}</Text>
      <Action label="Try again" onPress={retry} /><Action label="Change server" onPress={onClose} />
    </View> : <WebView
      key={version}
      ref={ref}
      source={{ uri: url }}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={request => {
        if (isWorkspaceNavigation(request.url, origin)) return true;
        reject();
        return false;
      }}
      onOpenWindow={({ nativeEvent }) => {
        if (isWorkspaceNavigation(nativeEvent.targetUrl, origin)) setUrl(nativeEvent.targetUrl);
        else reject();
      }}
      onNavigationStateChange={state => {
        if (isWorkspaceNavigation(state.url, origin)) {
          current.current = state.url;
          setBack(state.canGoBack);
        }
      }}
      onLoadStart={({ nativeEvent }) => {
        if (!isWorkspaceNavigation(nativeEvent.url, origin)) {
          ref.current?.stopLoading();
          setError('Paperclip redirected away from your configured HTTPS server.');
          return;
        }
        current.current = nativeEvent.url;
        setLoading(true);
      }}
      onLoadEnd={() => setLoading(false)}
      onError={() => setError('Check that the server is running, HTTPS is valid, and your phone can reach it over Wi-Fi or VPN.')}
      onHttpError={({ nativeEvent }) => {
        if (nativeEvent.url === current.current && nativeEvent.statusCode >= 500) {
          setError('The server returned HTTP ' + nativeEvent.statusCode + '. Check Paperclip and the reverse proxy.');
        }
      }}
      onContentProcessDidTerminate={() => setError('The web view closed. Reconnect to continue.')}
      onRenderProcessGone={() => setError('The web view closed. Reconnect to continue.')}
      javaScriptEnabled
      domStorageEnabled
      mixedContentMode="never"
      allowFileAccess={false}
      allowFileAccessFromFileURLs={false}
      allowUniversalAccessFromFileURLs={false}
      thirdPartyCookiesEnabled={false}
      sharedCookiesEnabled={false}
      allowsBackForwardNavigationGestures
      style={s.web}
    />}
    {loading && !error && <View style={s.loading} pointerEvents="none"><ActivityIndicator color="#BAAEFF" /><Text style={s.copy}>Connecting…</Text></View>}
  </View>;
}
function Action({ label, onPress, disabled }: { label:string; onPress:()=>void; disabled?:boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress}
    style={[s.button, disabled && {opacity:.42}]}><Text style={s.label}>{label}</Text></Pressable>;
}
const s=StyleSheet.create({
  frame:{flex:1,backgroundColor:'#111224'}, header:{paddingHorizontal:12,paddingVertical:8,gap:5,borderBottomColor:'#343552',borderBottomWidth:1},
  address:{color:'#C8CAE4',fontSize:13},actions:{flexDirection:'row',gap:8},
  button:{backgroundColor:'#27284A',paddingHorizontal:12,minHeight:44,justifyContent:'center',alignSelf:'flex-start',borderRadius:9},
  label:{color:'#F5F4FF',fontWeight:'600',fontSize:14},copy:{color:'#CACBE2',lineHeight:22,fontSize:15},
  notice:{padding:12,gap:6,backgroundColor:'#272443'},title:{fontSize:24,fontWeight:'700',color:'#F5F4FF'},
  web:{flex:1,backgroundColor:'#111224'},loading:{position:'absolute',top:90,right:12,left:12,flexDirection:'row',gap:8,alignItems:'center',padding:12,borderRadius:10,backgroundColor:'#27284A'},
  empty:{flex:1,justifyContent:'center',padding:24,gap:12}
});
