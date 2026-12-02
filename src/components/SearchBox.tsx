import { Pressable, Text, TextInput, View } from 'react-native';
import { styles } from '../styles';
import type { Tab } from '../types';

type SearchBoxProps = {
  tab: Tab;
  query: string;
  onQueryChange: (query: string) => void;
};

export function SearchBox({ tab, query, onQueryChange }: SearchBoxProps) {
  return (
    <View style={styles.searchBox}>
      <Text style={styles.searchIcon}>⌕</Text>
      <TextInput
        value={query}
        onChangeText={onQueryChange}
        placeholder={`Search ${tab.toLowerCase()}...`}
        placeholderTextColor="#A6A39C"
        style={styles.searchInput}
        returnKeyType="search"
      />
      {query.length > 0 && (
        <Pressable onPress={() => onQueryChange('')} hitSlop={8}>
          <Text style={styles.clearSearch}>×</Text>
        </Pressable>
      )}
    </View>
  );
}
