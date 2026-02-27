import { StatusBar } from 'expo-status-bar';
import { Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { firestore, collection, addDoc, serverTimestamp, MESSAGES, orderBy, query, onSnapshot, doc, deleteDoc } from './firebase/Config';
import React, { useEffect, useState } from 'react';

interface MessageData {
  id: string;
  text: string;
  time: string;
}

export default function App(): React.ReactElement {
  const [messages, setMessages] = useState<MessageData[]>([])
  const [newMessage, setNewMessage] = useState<string>('')

  useEffect(() => {
    const colRef = collection(firestore, MESSAGES)
    const q = query(colRef, orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(q, (snap) => {
      const rows: MessageData[] = snap.docs.map(d => {
        const data = d.data() as any
        const text = data.text ?? ''
        const created = data.createdAt?.toDate ?
          data.createdAt.toDate() : data.createdAt ?? null
        const time = created ? new Date(created).toLocaleString() : 'unknown'
        return {
          id: d.id,
          text: text,
          time: time
        }
      })
      setMessages(rows)
    }, (err) => {
      console.error('onSnapshot error',err)
    })
    return () => {
      unsubscribe()
    }
  }, [])
  

  const handleSend = async () => {
    if (!newMessage.trim()) return

    try {
      const colRef = collection(firestore, MESSAGES)
      await addDoc(colRef, {
        text: newMessage,
        createdAt: serverTimestamp()
      })
      setNewMessage('')
    } catch (error) {
      console.log(error)
    }
  }

  const handleDelete = async (messageId: string) => {
    try {
      const messageDoc = doc(firestore, MESSAGES, messageId)
      await deleteDoc(messageDoc)
    } catch (error) {
      console.error('Delete error:', error)
    }
  }

  return (
    <View style={styles.container}>
      <View>
        <TextInput
          placeholder='Type your message here...'
          value={newMessage}
          onChangeText={setNewMessage}
        />
        <Button title='Send' onPress={handleSend} />
      </View>
      <StatusBar style="auto" />
      <ScrollView
        style={styles.data}
        contentContainerStyle={styles.dataContent}
      >
        {messages.map((m) =>(
          <View key={m.id} style={styles.dataComponent}>
            <View style={styles.messageRow}>
              <View style={styles.messageContent}>
                <Text style={styles.messageTime}>{m.time}</Text>
                <Text style={styles.messageText}>{m.text}</Text>
              </View>
              <Button title='Delete' onPress={() => handleDelete(m.id)} color="#ff3333" />
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'flex-start',
    margin: 8,
    marginVertical: 42,
  },
  form: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  data: {
    width: '100%',
    marginTop: 8,
  },
  dataContent: {
    paddingBottom: 16,
  },
  dataComponent: {
    paddingVertical: 4,
  },
  messageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    marginVertical: 4,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  messageContent: {
    flex: 1,
    marginRight: 8,
  },
  messageTime: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    color: '#000',
  },
});
