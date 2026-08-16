import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CustomerTabNavigator from './CustomerTabNavigator';
import AddAddressScreen from './AddAddressScreen';
import SelectAddressScreen from './SelectAddressScreen';
import CreateOrderScreen from './CreateOrderScreen';
import OrderDetailScreen from './OrderDetailScreen';

const Stack = createNativeStackNavigator();

const CustomerNavigator = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="CustomerTabs"
        component={CustomerTabNavigator}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="SelectAddress"
        component={SelectAddressScreen}
        options={{
          title: 'Alamat',
        }}
      />

      <Stack.Screen
        name="AddAddress"
        component={AddAddressScreen}
        options={{
          title: 'Tambah Alamat',
        }}
      />

      <Stack.Screen
        name="CreateOrder"
        component={CreateOrderScreen}
        options={{
          title: 'Buat Pesanan',
        }}
      />

      <Stack.Screen
        name="OrderDetail"
        component={OrderDetailScreen}
        options={{
          title: 'Detail Pesanan',
        }}
      />
    </Stack.Navigator>
  );
};

export default CustomerNavigator;