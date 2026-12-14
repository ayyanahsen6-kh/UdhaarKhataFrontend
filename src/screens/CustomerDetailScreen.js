import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getCustomerTransactions, deleteTransaction } from '../api/transaction.api';
import { deleteCustomer } from '../api/customer.api';
import colors from '../theme/colors';

const formatMoney = (n) => 'Rs. ' + Number(n).toLocaleString('en-US');
const formatDate = (d) => new Date(d).toLocaleDateString('en-GB');
const getMessage = (err) => err.response?.data?.message || 'Server se connect nahi ho saka';

const CustomerDetailScreen = ({ route, navigation }) => {
  const { customerId } = route.params;
  const [customer, setCustomer] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setError('');
      const res = await getCustomerTransactions(customerId);
      const data = res.data.data;
      setCustomer(data.customer);
      setTransactions(data.transactions);
      setBalance(data.balance);
      navigation.setOptions({ title: data.customer.name });
    } catch (err) {
      setError(getMessage(err));
    }
    setLoading(false);
  };

  // Entry add karke wapas aane par bhi data dobara load ho
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [customerId])
  );

  const handleDeleteTransaction = (id) => {
    Alert.alert('Entry delete karo?', 'Kya aap yeh entry delete karna chahte ho?', [
      { text: 'Nahi', style: 'cancel' },
      {
        text: 'Haan, delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTransaction(id);
            loadData();
          } catch (err) {
            Alert.alert('Error', getMessage(err));
          }
        },
      },
    ]);
  };

  const handleDeleteCustomer = () => {
    Alert.alert(
      'Customer delete karo?',
      'Is customer ki saari entries bhi delete ho jayengi.',
      [
        { text: 'Nahi', style: 'cancel' },
        {
          text: 'Haan, delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCustomer(customerId);
              navigation.goBack();
            } catch (err) {
              Alert.alert('Error', getMessage(err));
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => {
    const isGave = item.type === 'GAVE';
    return (
      <TouchableOpacity
        style={styles.entry}
        onLongPress={() => handleDeleteTransaction(item._id)}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.entryType}>{isGave ? 'Udhaar diya' : 'Paisay mile'}</Text>
          {item.note ? <Text style={styles.entryNote}>{item.note}</Text> : null}
          <Text style={styles.entryDate}>{formatDate(item.date)}</Text>
        </View>
        <Text style={[styles.entryAmount, { color: isGave ? colors.danger : colors.primary }]}>
          {isGave ? '+ ' : '- '}
          {formatMoney(item.amount)}
        </Text>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Balance wala hissa */}
      <View style={styles.summary}>
        {customer?.phone ? <Text style={styles.phone}>{customer.phone}</Text> : null}
        <Text style={styles.balanceLabel}>
          {balance > 0 ? 'Is se lena hai' : 'Hisaab clear'}
        </Text>
        <Text style={[styles.balance, { color: balance > 0 ? colors.danger : colors.primary }]}>
          {formatMoney(balance)}
        </Text>
      </View>

      {/* Do buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.danger }]}
          onPress={() => navigation.navigate('AddTransaction', { customerId, type: 'GAVE' })}
        >
          <Text style={styles.actionText}>Maine Diya</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('AddTransaction', { customerId, type: 'GOT' })}
        >
          <Text style={styles.actionText}>Mujhe Mila</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={transactions}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={styles.empty}>Abhi koi entry nahi.</Text>}
        ListFooterComponent={
          transactions.length > 0 ? (
            <Text style={styles.hint}>Entry delete karne ke liye usay dabaye rakho</Text>
          ) : null
        }
      />

      <TouchableOpacity style={styles.deleteCustomer} onPress={handleDeleteCustomer}>
        <Text style={styles.deleteCustomerText}>Customer Delete Karo</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  summary: { backgroundColor: colors.card, alignItems: 'center', padding: 20 },
  phone: { color: colors.muted, marginBottom: 8 },
  balanceLabel: { color: colors.muted, fontSize: 13 },
  balance: { fontSize: 32, fontWeight: 'bold' },
  buttonRow: { flexDirection: 'row', padding: 16, gap: 12 },
  actionBtn: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center' },
  actionText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  error: { color: colors.danger, textAlign: 'center' },
  entry: {
    flexDirection: 'row', backgroundColor: colors.card, padding: 14,
    borderRadius: 12, marginBottom: 10, alignItems: 'center',
  },
  entryType: { fontSize: 15, fontWeight: 'bold', color: colors.text },
  entryNote: { fontSize: 13, color: colors.muted, marginTop: 2 },
  entryDate: { fontSize: 12, color: colors.muted, marginTop: 2 },
  entryAmount: { fontSize: 16, fontWeight: 'bold' },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 30 },
  hint: { textAlign: 'center', color: colors.muted, fontSize: 12, marginTop: 8 },
  deleteCustomer: { padding: 14, alignItems: 'center' },
  deleteCustomerText: { color: colors.danger, fontWeight: 'bold' },
});

export default CustomerDetailScreen;