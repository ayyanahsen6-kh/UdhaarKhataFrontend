import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { getCustomers } from '../api/customer.api';
import colors from '../theme/colors';

const formatMoney = (n) => 'Rs. ' + Number(n).toLocaleString('en-US');

const HomeScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadCustomers = async () => {
    try {
      setError('');
      const res = await getCustomers();
      setCustomers(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Server se connect nahi ho saka');
    }
    setLoading(false);
    setRefreshing(false);
  };

  // Jab bhi yeh screen samne aaye (add karke wapas aane par bhi) list dobara load ho
  useFocusEffect(
    useCallback(() => {
      loadCustomers();
    }, [])
  );

  // Sab customers ka balance jod do
  const total = customers.reduce((sum, c) => sum + c.balance, 0);

    const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('CustomerDetail', { customerId: item._id })}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.name}</Text>
        {item.phone ? <Text style={styles.phone}>{item.phone}</Text> : null}
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[styles.balance, { color: item.balance > 0 ? colors.danger : colors.primary }]}>
          {formatMoney(item.balance)}
        </Text>
        <Text style={styles.balanceLabel}>
          {item.balance > 0 ? 'Lena hai' : 'Hisaab clear'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Upar ka hissa */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.hello}>Salam, {user?.name}</Text>
            {user?.shopName ? <Text style={styles.shop}>{user.shopName}</Text> : null}
          </View>
          <TouchableOpacity onPress={logout}>
            <Text style={styles.logout}>Logout</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.totalLabel}>Kul Lena Hai</Text>
        <Text style={styles.totalAmount}>{formatMoney(total)}</Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={customers}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 90 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadCustomers();
            }}
          />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>Abhi koi customer nahi. Neeche + dabaa kar add karo.</Text>
        }
      />

      {/* Naya customer button */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddCustomer')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: colors.primary, padding: 20, paddingTop: 40 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  hello: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  shop: { color: '#C8E6C9', fontSize: 13 },
  logout: { color: '#fff', fontWeight: 'bold' },
  totalLabel: { color: '#C8E6C9', fontSize: 13 },
  totalAmount: { color: '#fff', fontSize: 30, fontWeight: 'bold' },
  error: { color: colors.danger, textAlign: 'center', marginTop: 12 },
  card: {
    flexDirection: 'row', backgroundColor: colors.card, padding: 14,
    borderRadius: 12, marginBottom: 10, alignItems: 'center',
  },
  name: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  phone: { fontSize: 13, color: colors.muted, marginTop: 2 },
  balance: { fontSize: 16, fontWeight: 'bold' },
  balanceLabel: { fontSize: 11, color: colors.muted },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center',
  },
  fabText: { color: '#fff', fontSize: 30, marginTop: -2 },
});

export default HomeScreen;