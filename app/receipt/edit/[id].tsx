// app/receipt/edit/[id].tsx
import { useState, useEffect } from 'react';
import { View, ScrollView, Alert, useColorScheme } from 'react-native';
import { Button, TextInput, Text, Card, IconButton, Divider } from 'react-native-paper';
import { useReceipts } from '@/hooks/use-receipts';
import { useLocalSearchParams, router } from 'expo-router';
import { Receipt, ReceiptItem } from '@/database/schema';
import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import {lightTheme, darkTheme} from '@/utils/utils'

export default function EditReceiptScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addReceipt, editReceipt, receipts } = useReceipts();
  const colorScheme = useColorScheme();
  const [vendor, setVendor] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [items, setItems] = useState<ReceiptItem[]>([{ name: '', qty: 1, price: 0 }]);
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme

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
    <ScrollView 
      style={{ flex: 1, backgroundColor: theme.bg }} 
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Section */}
      <View style={{ marginBottom: 24 }}>
        <Text style={{ 
          fontSize: 28, 
          fontWeight: 'bold', 
          color: theme.text,
          marginBottom: 4
        }}>
          {id && id !== 'new' ? 'Edit Receipt' : 'New Receipt'}
        </Text>
        <Text style={{ fontSize: 14, color: theme.textSecondary }}>
          Fill in the details below
        </Text>
      </View>

      {/* Basic Info Card */}
      <Card style={{ 
        backgroundColor: theme.cardBg, 
        marginBottom: 20,
        elevation: 2,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      }}>
        <Card.Content style={{ padding: 20 }}>
          <TextInput
            label="Customer *"
            value={vendor}
            onChangeText={setVendor}
            mode="outlined"
            style={{ marginBottom: 16, backgroundColor: theme.cardBg }}
            outlineColor={theme.border}
            activeOutlineColor={theme.primary}
            textColor={theme.text}
            left={<TextInput.Icon icon="account" color={theme.textSecondary} />}
          />
          
          <TextInput
            label="Date"
            value={date}
            onChangeText={setDate}
            mode="outlined"
            style={{ backgroundColor: theme.cardBg }}
            outlineColor={theme.border}
            activeOutlineColor={theme.primary}
            textColor={theme.text}
            left={<TextInput.Icon icon="calendar" color={theme.textSecondary} />}
          />
        </Card.Content>
      </Card>

      {/* Items Section */}
      <Card style={{ 
        backgroundColor: theme.cardBg, 
        marginBottom: 20,
        elevation: 2,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      }}>
        <Card.Content style={{ padding: 20 }}>
          <Text style={{ 
            fontSize: 18, 
            fontWeight: '600', 
            color: theme.text,
            marginBottom: 16
          }}>
            Items
          </Text>

          {items.map((item, index) => (
            <View 
              key={index} 
              style={{ 
                marginBottom: 16,
                padding: 16,
                backgroundColor: theme.surface,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: theme.border,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                <Text style={{ 
                  fontSize: 14, 
                  fontWeight: '600', 
                  color: theme.text,
                  flex: 1
                }}>
                  Item {index + 1}
                </Text>
                {items.length > 1 && (
                  <IconButton
                    icon="delete"
                    size={20}
                    iconColor={theme.error}
                    onPress={() => removeItem(index)}
                    style={{ margin: 0 }}
                  />
                )}
              </View>

              <TextInput
                placeholder="Item name"
                value={item.name}
                onChangeText={v => updateItem(index, 'name', v)}
                mode="outlined"
                style={{ marginBottom: 12, backgroundColor: theme.cardBg }}
                outlineColor={theme.border}
                activeOutlineColor={theme.primary}
                textColor={theme.text}
                dense
              />

              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  label="Qty"
                  value={item.qty.toString()}
                  onChangeText={v => updateItem(index, 'qty', parseInt(v) || 0)}
                  keyboardType="numeric"
                  mode="outlined"
                  style={{ flex: 1, backgroundColor: theme.cardBg }}
                  outlineColor={theme.border}
                  activeOutlineColor={theme.primary}
                  textColor={theme.text}
                  dense
                />
                <TextInput
                  label="Price (₦)"
                  value={item.price.toString()}
                  onChangeText={v => updateItem(index, 'price', v)}
                  keyboardType="decimal-pad"
                  mode="outlined"
                  style={{ flex: 2, backgroundColor: theme.cardBg }}
                  outlineColor={theme.border}
                  activeOutlineColor={theme.primary}
                  textColor={theme.text}
                  dense
                />
              </View>

              <View style={{ 
                marginTop: 8,
                padding: 8,
                backgroundColor: theme.cardBg,
                borderRadius: 8,
                alignItems: 'flex-end'
              }}>
                <Text style={{ fontSize: 12, color: theme.textSecondary }}>
                  Subtotal
                </Text>
                <Text style={{ 
                  fontSize: 16, 
                  fontWeight: '600', 
                  color: theme.primary 
                }}>
                  ₦{(item.qty * item.price).toFixed(2)}
                </Text>
              </View>
            </View>
          ))}

          <Button 
            mode="outlined" 
            onPress={addItem} 
            icon="plus"
            style={{ 
              marginTop: 8,
              borderColor: theme.primary,
            }}
            textColor={theme.primary}
          >
            Add Another Item
          </Button>
        </Card.Content>
      </Card>

      {/* Total Card */}
      <Card style={{ 
        backgroundColor: theme.primary, 
        marginBottom: 20,
        elevation: 3,
        shadowColor: theme.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      }}>
        <Card.Content style={{ padding: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: '600', color: '#ffffff' }}>
              Total Amount
            </Text>
            <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#ffffff' }}>
              ₦{calculateTotal().toFixed(2)}
            </Text>
          </View>
        </Card.Content>
      </Card>

      {/* Notes Section */}
      <Card style={{ 
        backgroundColor: theme.cardBg, 
        marginBottom: 24,
        elevation: 2,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      }}>
        <Card.Content style={{ padding: 20 }}>
          <TextInput
            label="Note (optional)"
            value={note}
            onChangeText={setNote}
            mode="outlined"
            multiline
            numberOfLines={4}
            style={{ backgroundColor: theme.cardBg }}
            outlineColor={theme.border}
            activeOutlineColor={theme.primary}
            textColor={theme.text}
            left={<TextInput.Icon icon="note-text" color={theme.textSecondary} />}
          />
        </Card.Content>
      </Card>

      {/* Submit Button */}
      <Button 
        mode="contained" 
        onPress={handleSubmit} 
        disabled={!vendor.trim()}
        style={{ 
          paddingVertical: 8,
          borderRadius: 12,
          elevation: 4,
        }}
        buttonColor={theme.primary}
        textColor="#ffffff"
        contentStyle={{ paddingVertical: 8 }}
        labelStyle={{ fontSize: 16, fontWeight: '600' }}
      >
        {id && id !== 'new' ? 'Update Receipt' : 'Save Receipt'}
      </Button>
    </ScrollView>
  );
}