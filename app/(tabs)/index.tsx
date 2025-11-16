import React, { useEffect, useState } from 'react';
import { View, FlatList, RefreshControl, Text, useColorScheme, Animated } from 'react-native';
import { Button, Searchbar, Snackbar, FAB, Card } from 'react-native-paper';
import { useReceipts } from '@/hooks/use-receipts';
import { ReceiptCard } from '@/components/ReceiptCard';
import { router } from 'expo-router';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const { receipts, loading, error, fetchReceipts, removeReceipt } = useReceipts();
  const [search, setSearch] = useState('');
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  // Beautiful theme colors
  const theme = colorScheme === 'dark' ? {
    bg: '#0f172a',
    cardBg: '#1e293b',
    surface: '#334155',
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
    primary: '#3b82f6',
    primaryLight: '#60a5fa',
    border: '#475569',
    error: '#ef4444',
    success: '#10b981',
    shadow: 'rgba(0, 0, 0, 0.5)',
    searchBg: '#1e293b',
  } : {
    bg: '#f8fafc',
    cardBg: '#ffffff',
    surface: '#f1f5f9',
    text: '#0f172a',
    textSecondary: '#64748b',
    primary: '#3b82f6',
    primaryLight: '#93c5fd',
    border: '#e2e8f0',
    error: '#ef4444',
    success: '#10b981',
    shadow: 'rgba(0, 0, 0, 0.1)',
    searchBg: '#ffffff',
  };

  useEffect(() => {
    fetchReceipts();
  }, []);

  useEffect(() => {
    if (error) {
      setSnackbarMessage(error);
      setSnackbarVisible(true);
    }
  }, [error]);

  const handleSearch = (query: string) => {
    setSearch(query);
    fetchReceipts(query);
  };

  const handleDelete = (id: number) => {
    removeReceipt(id);
    setSnackbarMessage('Receipt deleted successfully');
    setSnackbarVisible(true);
  };

  const getTotalAmount = () => {
    return receipts.reduce((sum, receipt) => sum + receipt.amount, 0);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header Section */}
      <View style={{ 
        paddingTop: 16, 
        paddingHorizontal: 20,
        paddingBottom: 12,
        backgroundColor: theme.bg,
      }}>
       

        {/* Summary Card */}
        {receipts.length > 0 && (
          <Card style={{ 
            backgroundColor: theme.primary,
            marginBottom: 16,
            elevation: 1,
            shadowColor: theme.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
          }}>
            <Card.Content style={{ padding: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', marginBottom: 4 }}>
                    Total Value
                  </Text>
                  <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#ffffff' }}>
                    ₦{getTotalAmount().toFixed(2)}
                  </Text>
                </View>
                <View style={{ 
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                }}>
                  <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#ffffff' }}>
                    {receipts.length}
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        <Searchbar
          placeholder="Search by customer or note..."
          onChangeText={handleSearch}
          value={search}
          style={{ 
            backgroundColor: theme.searchBg,
            elevation: 2,
            shadowColor: theme.shadow,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            borderRadius: 12,
          }}
          inputStyle={{ color: theme.text }}
          iconColor={theme.textSecondary}
          placeholderTextColor={theme.textSecondary}
        />
      </View>

      {/* Receipts List */}
      <FlatList
        data={receipts}
        refreshControl={
          <RefreshControl 
            refreshing={loading} 
            onRefresh={() => fetchReceipts(search)}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
        keyExtractor={item => item.id!.toString()}
        renderItem={({ item }) => (
          <ReceiptCard
            receipt={item}
            onEdit={() => router.push(`/receipt/edit/${item.id}`)}
            onDelete={() => handleDelete(item.id!)}
          />
        )}
        ListEmptyComponent={
          <View style={{ 
            flex: 1, 
            justifyContent: 'center', 
            alignItems: 'center', 
            paddingVertical: 80,
            paddingHorizontal: 24 
          }}>
            <View style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: theme.surface,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 24,
            }}>
              <Text style={{ fontSize: 48 }}>📄</Text>
            </View>
            
            <Text style={{ 
              fontSize: 22, 
              fontWeight: '600', 
              color: theme.text,
              marginBottom: 8,
              textAlign: 'center'
            }}>
              {loading ? 'Loading receipts...' : search ? 'No receipts found' : 'No receipts yet'}
            </Text>
            
            <Text style={{ 
              fontSize: 14, 
              color: theme.textSecondary,
              marginBottom: 24,
              textAlign: 'center',
              maxWidth: 300,
            }}>
              {search 
                ? 'Try adjusting your search terms' 
                : 'Start tracking your receipts by adding your first one'}
            </Text>
            
            {!loading && !search && (
              <Button
                mode="contained"
                onPress={() => router.push({pathname:'/receipt/edit/[id]', params: {id: 'new'}})}
                style={{ 
                  paddingHorizontal: 24,
                  paddingVertical: 4,
                  borderRadius: 12,
                  elevation: 3,
                }}
                buttonColor={theme.primary}
                textColor="#ffffff"
                icon="plus"
                contentStyle={{ paddingVertical: 8 }}
                labelStyle={{ fontSize: 16, fontWeight: '600' }}
              >
                Add Your First Receipt
              </Button>
            )}
          </View>
        }
        contentContainerStyle={{ 
          padding: 16, 
          paddingBottom: 100,
          flexGrow: 1 
        }}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button */}
      <FAB
        icon="plus"
        style={{ 
          position: 'absolute', 
          margin: 20, 
          right: 0, 
          bottom: 0,
          backgroundColor: theme.primary,
          borderRadius: 16,
        }}
        color="#ffffff"
        onPress={() => router.push('/receipt/edit/new')}
      />

      {/* Snackbar */}
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={{
          backgroundColor: theme.cardBg,
          borderRadius: 12,
          marginBottom: 20,
          marginHorizontal: 16,
        }}
        action={{
          label: 'OK',
          labelStyle: { color: theme.primary },
          onPress: () => setSnackbarVisible(false),
        }}
      >
        <Text style={{ color: theme.text }}>{snackbarMessage}</Text>
      </Snackbar>
    </View>
  );
}