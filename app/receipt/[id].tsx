// app/receipt/[id].tsx
import { useEffect, useState } from 'react';
import { View, ScrollView, Alert, useColorScheme } from 'react-native';
import { Button, Card, Text, Divider, ActivityIndicator, Chip } from 'react-native-paper';
import { useLocalSearchParams, router } from 'expo-router';
import { getReceiptById } from '@/db/db';
import { usePdf } from '@/hooks/use-pdf';
import { Receipt } from '@/db/schema';
import {lightTheme, darkTheme} from '@/utils/utils'


export default function ViewReceiptScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { generateAndShare } = usePdf();
  const colorScheme = useColorScheme();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [loading, setLoading] = useState(true);
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme

  useEffect(() => {
    loadReceipt();
  }, [id]);

  const loadReceipt = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const r = await getReceiptById(Number(id));
      setReceipt(r);
    } catch (e) {
      Alert.alert('Error', 'Failed to load receipt');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!receipt) return;
    try {
      await generateAndShare(receipt);
    } catch (e) {
      Alert.alert('Share Failed', e instanceof Error ? e.message : 'Try again');
    }
  };

  const handleEdit = () => {
    router.push(`/receipt/edit/${id}`);
  };

  if (loading) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center',
        backgroundColor: theme.bg 
      }}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={{ marginTop: 16, color: theme.textSecondary }}>Loading receipt...</Text>
      </View>
    );
  }

  if (!receipt) {
    return (
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        padding: 24,
        backgroundColor: theme.bg 
      }}>
        <View style={{
          width: 100,
          height: 100,
          borderRadius: 50,
          backgroundColor: theme.surface,
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 24,
        }}>
          <Text style={{ fontSize: 40 }}>❌</Text>
        </View>
        <Text style={{ fontSize: 20, fontWeight: '600', color: theme.text, marginBottom: 8 }}>
          Receipt not found
        </Text>
        <Text style={{ color: theme.textSecondary, marginBottom: 24, textAlign: 'center' }}>
          The receipt you're looking for doesn't exist
        </Text>
        <Button 
          mode="contained" 
          onPress={() => router.back()}
          buttonColor={theme.primary}
        >
          Go Back
        </Button>
      </View>
    );
  }

  return (
    <ScrollView 
      style={{ flex: 1, backgroundColor: theme.bg }} 
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Card */}
      <Card style={{
        backgroundColor: theme.primary,
        marginBottom: 20,
        elevation: 4,
        shadowColor: theme.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        borderRadius: 16,
      }}>
        <Card.Content style={{ padding: 24 }}>
          <View style={{ marginBottom: 12 }}>
            <Text style={{ 
              fontSize: 14, 
              color: 'rgba(255,255,255,0.8)',
              marginBottom: 4,
              fontWeight: '500'
            }}>
              RECEIPT FOR
            </Text>
            <Text style={{ 
              fontSize: 28, 
              fontWeight: 'bold',
              color: '#ffffff',
              marginBottom: 8
            }}>
              {receipt.vendor}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Chip
                mode="flat"
                style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                textStyle={{ color: '#ffffff', fontSize: 12 }}
                icon="calendar"
              >
                {new Date(receipt.date).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </Chip>
              <Chip
                mode="flat"
                style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                textStyle={{ color: '#ffffff', fontSize: 12 }}
                icon="shopping"
              >
                {receipt.items.length} {receipt.items.length === 1 ? 'item' : 'items'}
              </Chip>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Items Card */}
      <Card style={{
        backgroundColor: theme.cardBg,
        marginBottom: 20,
        elevation: 2,
        shadowColor: theme.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.border,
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

          {receipt.items.map((item, i) => (
            <View key={i}>
              <View style={{ 
                flexDirection: 'row', 
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                paddingVertical: 12
              }}>
                <View style={{ flex: 1, marginRight: 16 }}>
                  <Text style={{ 
                    fontSize: 16, 
                    fontWeight: '500',
                    color: theme.text,
                    marginBottom: 4
                  }}>
                    {item.name || 'Unnamed Item'}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={{ fontSize: 13, color: theme.textSecondary }}>
                      Qty: {item.qty}
                    </Text>
                    <Text style={{ fontSize: 13, color: theme.textSecondary }}>•</Text>
                    <Text style={{ fontSize: 13, color: theme.textSecondary }}>
                      ₦{item.price.toFixed(2)} each
                    </Text>
                  </View>
                </View>
                <Text style={{ 
                  fontSize: 16, 
                  fontWeight: '600',
                  color: theme.primary
                }}>
                  ₦{(item.qty * item.price).toFixed(2)}
                </Text>
              </View>
              {i < receipt.items.length - 1 && (
                <Divider style={{ backgroundColor: theme.divider }} />
              )}
            </View>
          ))}

          <Divider style={{ marginVertical: 16, height: 2, backgroundColor: theme.divider }} />

          {/* Total */}
          <View style={{ 
            flexDirection: 'row', 
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 8
          }}>
            <Text style={{ 
              fontSize: 20, 
              fontWeight: 'bold',
              color: theme.text
            }}>
              Total
            </Text>
            <Text style={{ 
              fontSize: 28, 
              fontWeight: 'bold',
              color: theme.primary
            }}>
              ₦{receipt.amount.toFixed(2)}
            </Text>
          </View>
        </Card.Content>
      </Card>

      {/* Note Card */}
      {receipt.note && (
        <Card style={{
          backgroundColor: theme.cardBg,
          marginBottom: 20,
          elevation: 2,
          shadowColor: theme.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.border,
        }}>
          <Card.Content style={{ padding: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ 
                fontSize: 18, 
                fontWeight: '600', 
                color: theme.text
              }}>
                Note
              </Text>
            </View>
            <View style={{
              backgroundColor: theme.chipBg,
              padding: 12,
              borderRadius: 8,
              borderLeftWidth: 3,
              borderLeftColor: theme.primary,
            }}>
              <Text style={{ 
                fontSize: 14,
                color: theme.textSecondary,
                lineHeight: 20,
                fontStyle: 'italic'
              }}>
                "{receipt.note}"
              </Text>
            </View>
          </Card.Content>
        </Card>
      )}

      {/* Action Buttons */}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Button
          mode="contained"
          icon="share-variant"
          onPress={handleShare}
          style={{ 
            flex: 1,
            borderRadius: 12,
            elevation: 2,
          }}
          buttonColor={theme.primary}
          contentStyle={{ paddingVertical: 8 }}
          labelStyle={{ fontSize: 15, fontWeight: '600' }}
        >
          Share PDF
        </Button>
        <Button
          mode="outlined"
          icon="pencil"
          onPress={handleEdit}
          style={{ 
            flex: 1,
            borderRadius: 12,
            borderColor: theme.border,
            borderWidth: 2,
          }}
          textColor={theme.text}
          contentStyle={{ paddingVertical: 8 }}
          labelStyle={{ fontSize: 15, fontWeight: '600' }}
        >
          Edit
        </Button>
      </View>
    </ScrollView>
  );
}