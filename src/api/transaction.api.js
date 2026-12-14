import client from './client';

export const getCustomerTransactions = (customerId) =>
  client.get(`/customers/${customerId}/transactions`);
export const addTransaction = (data) => client.post('/transactions', data);
export const deleteTransaction = (id) => client.delete(`/transactions/${id}`);