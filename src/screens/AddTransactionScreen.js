import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator,
} from 'react-native';
import { addTransaction } from '../api/transaction.api';
import colors from '../theme/colors';

const AddTransactionScreen = ({ route, navigation }) => {
  const { customerId, type } = route.params;
  const isGave = type === 'GAVE';
  const mainColor = isGave ? colors.danger : colors.primary;

  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Header ka naam aur rang type ke hisaab se
  useEffect(() => {
    navigation.setOptions({
      title: isGave ? 'Udhaar Diya' : 'Paisay Mile',
      headerStyle: { backgroundColor: mainColor },
      headerTintColor: '#fff',
    });
  }, []);

  const handleSave = async () => {
    if (!amount || Number(amount) <= 0) {
      setError('Sahi amount likho (0 se zyada)');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await addTransaction({ customerId, type, amount: Number(amount), note: note.trim() });
      navigation.goBack();
    } catch (err) {
      setError(err.response?.data?.message || 'Server se connect nahi ho saka');
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Amount (Rs.)</Text>
      <TextInput
        style={[styles.input, styles.amountInput]}
        placeholder="0"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />

      <Text style={styles.label}>Note (optional)</Text>
      <TextInput
        style={styles.input}
        placeholder="Jaise: ration, doodh..."
        value={note}
        onChangeText={setNote}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        style={[styles.button, { backgroundColor: mainColor }]}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save</Text>}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: colors.background },
  label: { color: colors.muted, marginBottom: 6 },
  input: {
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, padding: 12, marginBottom: 16, fontSize: 16, color: colors.text,
  },
  amountInput: { fontSize: 28, fontWeight: 'bold' },
  error: { color: colors.danger, marginBottom: 12 },
  button: { padding: 14, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});

export default AddTransactionScreen;