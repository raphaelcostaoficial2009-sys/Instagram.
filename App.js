import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ username: '', email: '', password: '' });
  const [newPost, setNewPost] = useState({ caption: '', image: null });
  const [isLogin, setIsLogin] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setUser({ token });
      fetchPosts(token);
    }
  }, []);

  const fetchPosts = async (token) => {
    try {
      const res = await axios.get('http://localhost:5000/api/posts', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', loginData);
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      fetchPosts(res.data.token);
    } catch (err) {
      alert('Login failed');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/auth/register', registerData);
      alert('Registered successfully');
      setIsLogin(true);
    } catch (err) {
      alert('Registration failed');
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('caption', newPost.caption);
    formData.append('image', newPost.image);
    try {
      await axios.post('http://localhost:5000/api/posts', formData, {
        headers: { Authorization: `Bearer ${user.token}`, 'Content-Type': 'multipart/form-data' }
      });
      fetchPosts(user.token);
      setNewPost({ caption: '', image: null });
    } catch (err) {
      alert('Post failed');
    }
  };

  const handleLike = async (postId) => {
    try {
      await axios.put(`http://localhost:5000/api/posts/${postId}/like`, {}, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchPosts(user.token);
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) {
    return (
      <div className="auth">
        {isLogin ? (
          <form onSubmit={handleLogin}>
            <h2>Login</h2>
            <input type="email" placeholder="Email" value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} />
            <input type="password" placeholder="Password" value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} />
            <button type="submit">Login</button>
            <p onClick={() => setIsLogin(false)}>Register</p>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <h2>Register</h2>
            <input type="text" placeholder="Username" value={registerData.username} onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })} />
            <input type="email" placeholder="Email" value={registerData.email} onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })} />
            <input type="password" placeholder="Password" value={registerData.password} onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })} />
            <button type="submit">Register</button>
            <p onClick={() => setIsLogin(true)}>Login</p>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <h1>Instagram Clone</h1>
        <button onClick={() => { localStorage.removeItem('token'); setUser(null); }}>Logout</button>
      </header>
      <form onSubmit={handlePost} className="post-form">
        <input type="text" placeholder="Caption" value={newPost.caption} onChange={(e) => setNewPost({ ...newPost, caption: e.target.value })} />
        <input type="file" onChange={(e) => setNewPost({ ...newPost, image: e.target.files[0] })} />
        <button type="submit">Post</button>
      </form>
      <div className="posts">
        {posts.map(post => (
          <div key={post._id} className="post">
            <h3>{post.user.username}</h3>
            <img src={`http://localhost:5000/${post.image}`} alt="Post" />
            <p>{post.caption}</p>
            <button onClick={() => handleLike(post._id)}>Like ({post.likes.length})</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;