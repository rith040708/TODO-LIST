import { Text, View } from 'react-native';
import { styles } from '../styles';

export function AppHeader() {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.eyebrow}>YOUR SPACE</Text>
        <Text style={styles.greeting}>{greeting}.</Text>
        <Text style={styles.subtitle}>A little progress goes a long way.</Text>
      </View>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>✦</Text>
      </View>
    </View>
  );
}
