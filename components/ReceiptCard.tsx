// components/ui/ReceiptCard.tsx
import React from 'react';
import { View, Text, Pressable, useColorScheme } from 'react-native';
import { Card, IconButton, Chip } from 'react-native-paper';
import { Receipt } from '@/db/schema';
import { router } from 'expo-router';

interface ReceiptCardProps {
  receipt: Receipt;
  onEdit: () => void;
  onDelete: () => void;
}

export const ReceiptCard = ({ receipt, onEdit, onDelete }: ReceiptCardProps) => {
  const colorScheme = useColorScheme();

  // Beautiful theme colors
  const theme = colorScheme === 'dark' ? {
    cardBg: '#1e293b',
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
    textTertiary: '#64748b',
    primary: '#3b82f6',
    primaryLight: '#60a5fa',
    border: '#475569',
    error: '#ef4444',
    success: '#10b981',
    shadow: 'rgba(0, 0, 0, 0.5)',
    chipBg: '#334155',
  } : {
    cardBg: '#ffffff',
    text: '#0f172a',
    textSecondary: '#64748b',
    textTertiary: '#94a3b8',
    primary: '#3b82f6',
    primaryLight: '#2563eb',
    border: '#e2e8f0',
    error: '#ef4444',
    success: '#10b981',
    shadow: 'rgba(0, 0, 0, 0.1)',
    chipBg: '#f1f5f9',
  };

  const handlePreview = () => {
    router.push(`/receipt/${receipt.id}`);
  };

  return (
    <Pressable onPress={handlePreview}>
      <Card
        style={{
          marginVertical: 8,
          backgroundColor: theme.cardBg,
          elevation: 2,
          shadowColor: theme.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.border,
        }}
      >
        <Card.Content style={{ paddingVertical: 16, paddingHorizontal: 16 }}>
          {/* Header Row */}
          <View style={{ 
            flexDirection: 'row', 
            justifyContent: 'space-between', 
            alignItems: 'flex-start',
            marginBottom: 12 
          }}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={{ 
                fontSize: 18, 
                fontWeight: '700', 
                color: theme.text,
                marginBottom: 4 
              }}>
                {receipt.vendor}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ 
                  color: theme.textSecondary, 
                  fontSize: 13,
                  marginRight: 8
                }}>
                  {new Date(receipt.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </Text>
                {receipt.items && receipt.items.length > 0 && (
                  <Chip
                    mode="flat"
                    style={{ 
                      height: 24,
                      backgroundColor: theme.chipBg,
                    }}
                    textStyle={{ 
                      fontSize: 11, 
                      color: theme.textSecondary,
                      marginVertical: 0,
                      lineHeight: 18,
                    }}
                  >
                    {receipt.items.length} {receipt.items.length === 1 ? 'item' : 'items'}
                  </Chip>
                )}
              </View>
            </View>

            {/* Amount Badge */}
            <View style={{
              backgroundColor: theme.primary,
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 12,
              minWidth: 80,
              alignItems: 'center',
            }}>
              <Text style={{ 
                fontSize: 11, 
                color: 'rgba(255,255,255,0.8)',
                fontWeight: '500',
                marginBottom: 2
              }}>
                TOTAL
              </Text>
              <Text style={{ 
                fontWeight: 'bold', 
                color: '#ffffff',
                fontSize: 16 
              }}>
                ₦{receipt.amount.toFixed(2)}
              </Text>
            </View>
          </View>

          {/* Note Section */}
          {receipt.note && (
            <View style={{
              backgroundColor: theme.chipBg,
              padding: 10,
              borderRadius: 8,
              borderLeftWidth: 3,
              borderLeftColor: theme.primary,
            }}>
              <Text
                numberOfLines={2}
                style={{ 
                  color: theme.textSecondary,
                  fontSize: 13,
                  lineHeight: 18,
                  fontStyle: 'italic'
                }}
              >
                "{receipt.note}"
              </Text>
            </View>
          )}
        </Card.Content>

        {/* Action Buttons */}
        <View style={{ 
          flexDirection: 'row', 
          justifyContent: 'flex-end',
          alignItems: 'center',
          paddingHorizontal: 8,
          paddingBottom: 8,
          borderTopWidth: 1,
          borderTopColor: theme.border,
          marginTop: 8,
        }}>
          <IconButton 
            icon="eye" 
            size={20} 
            iconColor={theme.primary}
            onPress={handlePreview}
            style={{ margin: 0 }}
          />
          <IconButton 
            icon="pencil" 
            size={20} 
            iconColor={theme.textSecondary}
            onPress={onEdit}
            style={{ margin: 0 }}
          />
          <IconButton 
            icon="delete" 
            size={20} 
            iconColor={theme.error}
            onPress={onDelete}
            style={{ margin: 0 }}
          />
        </View>
      </Card>
    </Pressable>
  );
};