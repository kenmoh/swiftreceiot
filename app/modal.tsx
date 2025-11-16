// app/receipt/edit/[id].tsx
import { useState, useEffect } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import { Button, TextInput, Text, Card, IconButton } from 'react-native-paper';
import { useReceipts } from '@/hooks/use-receipts';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Receipt, ReceiptItem } from '@/db/schema';

export default function EditReceiptScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addReceipt, editReceipt, receipts } = useReceipts();

  const [vendor, setVendor] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [items, setItems] = useState<ReceiptItem[]>([{ name: '', qty: 1, price: 0 }]);

  // Load existing receipt if editing
  useEffect(() => {
    if (id && id !== 'new') {
      const receipt = receipts.find(r => r.id === Number(id));
      if (receipt) {
        setVendor(receipt.vendor);
        setAmount(receipt.amount.toString());
        setDate(receipt.date.slice(0, 10));
        setNote(receipt.note || '');
        setItems(receipt.items);
      }
    }
  }, [id, receipts]);

  const addItem = () => {
    setItems([...items, { name: '', qty: 1, price: 0 }]);
  };

  const updateItem = (index: number, field: keyof ReceiptItem, value: string | number) => {
    const newItems = [...items];
    // @ts-ignore
    newItems[index][field] = typeof value === 'string' && field === 'price' ? parseFloat(value) || 0 : value;
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.qty * item.price, 0);
  };

  const handleSubmit = async () => {
    const total = calculateTotal();
    if (!vendor.trim()) {
      Alert.alert('Validation', 'Vendor is required');
      return;
    }
    if (total <= 0) {
      Alert.alert('Validation', 'Total amount must be > 0');
      return;
    }

    const receipt = {
      vendor: vendor.trim(),
      amount: total,
      date: `${date}T00:00:00.000Z`,
      items,
      note: note.trim() || undefined,
    };

    try {
      if (id && id !== 'new') {
        await editReceipt({ ...receipt, id: Number(id) });
      } else {
        await addReceipt(receipt);
      }
      router.back();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Save failed');
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f8fafc' }} contentContainerStyle={{ padding: 16 }}>
      <TextInput
        label="Vendor *"
        value={vendor}
        onChangeText={setVendor}
        style={{ marginBottom: 12 }}
      />

      <TextInput
        label="Date"
        value={date}
        onChangeText={setDate}
        keyboardType="default"
        mode="outlined"
        style={{ marginBottom: 12 }}
      />

      <Card style={{ marginBottom: 16 }}>
        <Card.Title title="Items" />
        <Card.Content>
          {items.map((item, index) => (
            <View key={index} style={{ flexDirection: 'row', marginBottom: 8, alignItems: 'center' }}>
              <TextInput
                placeholder="Item name"
                value={item.name}
                onChangeText={v => updateItem(index, 'name', v)}
                style={{ flex: 2, marginRight: 6 }}
              />
              <TextInput
                label="Qty"
                value={item.qty.toString()}
                onChangeText={v => updateItem(index, 'qty', parseInt(v) || 0)}
                keyboardType="numeric"
                style={{ width: 70, marginRight: 6 }}
              />
              <TextInput
                label="Price"
                value={item.price.toString()}
                onChangeText={v => updateItem(index, 'price', v)}
                keyboardType="decimal-pad"
                style={{ flex: 1, marginRight: 6 }}
              />
              <IconButton
                icon="delete"
                size={20}
                iconColor="#ef4444"
                onPress={() => removeItem(index)}
              />
            </View>
          ))}
          <Button mode="text" onPress={addItem} icon="plus">
            Add Item
          </Button>
        </Card.Content>
      </Card>

      <Text>Total: ₦{calculateTotal().toFixed(2)}</Text>

      <TextInput
        label="Note (optional)"
        value={note}
        onChangeText={setNote}
        multiline
        numberOfLines={3}
        style={{ marginBottom: 16 }}
      />

      <Button mode="contained" onPress={handleSubmit} disabled={!vendor.trim()}>
        {id && id !== 'new' ? 'Update Receipt' : 'Save Receipt'}
      </Button>
    </ScrollView>
  );
}