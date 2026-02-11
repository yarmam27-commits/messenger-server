import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, Text, ScrollView } from 'react-native';
import io from 'socket.io-client';
import axios from 'axios';

const socket = io('http://ТВОЙ_IP_ИЛИ_DNS_СЕРВЕРА:5000'); // адрес сервера

export default function App() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    socket.on('chatMessage', (data) => {
      setMessages(prev => [...prev, data]);
    });
  }, []);

  const register = async () => {
    try {
      const res = await axios.post('http://ТВОЙ_IP_ИЛИ_DNS_СЕРВЕРА:5000/register', {
        username, email, password
      });
      alert(res.data.message);
      setLoggedIn(true);
    } catch (err) {
      alert(err.response.data.message);
    }
  };

  const login = async () => {
    try {
      const res = await axios.post('http://ТВОЙ_IP_ИЛИ_DNS_СЕРВЕРА:5000/login', {
        email, password
      });
      alert(res.data.message);
      setUsername(res.data.username);
      setLoggedIn(true);
    } catch (err) {
      alert(err.response.data.message);
    }
  };

  const sendMessage = () => {
    if (!message) return;
    socket.emit('chatMessage', { username, message });
    setMessage('');
  };

  if (!loggedIn) {
    return (
      <View style={{ padding: 20 }}>
        <Text>Регистрация / Логин</Text>
        <TextInput placeholder="Username" value={username} onChangeText={setUsername} />
        <TextInput placeholder="Email" value={email} onChangeText={setEmail} />
        <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
        <Button title="Register" onPress={register} />
        <Button title="Login" onPress={login} />
      </View>
    );
  }

  return (
    <View style={{ padding: 20, flex: 1 }}>
      <ScrollView style={{ flex: 1, borderWidth: 1, marginBottom: 10 }}>
        {messages.map((m, i) => <Text key={i}>{m.username}: {m.message}</Text>)}
      </ScrollView>
      <TextInput placeholder="Message" value={message} onChangeText={setMessage} />
      <Button title="Send" onPress={sendMessage} />
    </View>
  );
}