import client from './client';

export const getCustomers = () => client.get('/customers');
export const addCustomer = (data) => client.post('/customers', data);
export const deleteCustomer = (id) => client.delete(`/customers/${id}`);