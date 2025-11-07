'use client'; 

import { useState, useEffect, FormEvent } from 'react';
import axios, { AxiosError } from 'axios'; 

// API'mizin temel URL'si (Rails Server - Port 3000)
const API_URL = 'http://localhost:3000/api/v1/shifts';

// ---- Tip Tanımlamaları ----
interface Shift {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  user_id: number;
}

interface ErrorResponse {
  error: string;
}
// ------------------------------

export default function Home() {
  const [shifts, setShifts] = useState<Shift[]>([]); 
  const [name, setName] = useState<string>('');
  const [startTime, setStartTime] = useState<string>('');
  const [endTime, setEndTime] = useState<string>('');
  const [userId, setUserId] = useState<number>(1);
  const [message, setMessage] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);

  // Vardiyaları Backend'den Çekme Fonksiyonu
  const fetchShifts = async () => {
    try {
      const response = await axios.get<Shift[]>(API_URL);
      
      // KRİTİK DÜZELTME: Gelen verinin bir dizi olup olmadığını kontrol et (TypeError'ı önler)
      if (Array.isArray(response.data)) {
          setShifts(response.data);
          setMessage('');
      } else {
           // Backend'den dizi beklenirken başka bir tip gelirse (örn. null veya {})
           setShifts([]);
           setMessage('');
      }
    } catch (error) {
      console.error('Vardiyalar çekilirken hata oluştu:', error);
      setIsError(true);
      setMessage('Vardiyalar yüklenemedi. Backend bağlantısını veya CORS ayarını kontrol edin.');
    }
  };

  useEffect(() => {
    fetchShifts();
    const interval = setInterval(fetchShifts, 5000);
    return () => clearInterval(interval);
  }, []);

  // Yeni Vardiya Ekleme Fonksiyonu
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);

    try {
      const newShift = {
        name,
        start_time: startTime,
        end_time: endTime,
        user_id: userId,
      };

      const response = await axios.post<Shift>(API_URL, { shift: newShift });
      
      if (response.status === 201) {
        setMessage(`Vardiya başarıyla eklendi: ${response.data.name}`);
        // Yeni vardiyayı listeye ekle ve formu temizle
        setShifts([...shifts, response.data]); 
        setName('');
        setStartTime('');
        setEndTime('');
      }

    } catch (error) {
      const axiosError = error as AxiosError<ErrorResponse>; 
      
      if (axiosError.response && axiosError.response.status === 409) {
        setIsError(true);
        setMessage(axiosError.response.data?.error || 'Vardiya çakışması tespit edildi!'); 
      } else if (axiosError.response && axiosError.response.data && axiosError.response.data.error) {
        setIsError(true);
        setMessage(`Hata: ${axiosError.response.data.error}`);
      } else {
        setIsError(true);
        setMessage('Vardiya eklenirken beklenmeyen bir hata oluştu.'); 
      }
      console.error('Vardiya eklenirken hata:', error);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Vardiya Yönetim Sistemi</h1>
      
      {/* Mesaj Alanı (Cypress için data-cy etiketi eklendi) */}
      {message && (
        <div data-cy="message-box" 
          style={{ 
            padding: '10px', 
            margin: '15px 0', 
            borderRadius: '5px',
            backgroundColor: isError ? '#f8d7da' : '#d4edda', 
            color: isError ? '#721c24' : '#155724',
            border: `1px solid ${isError ? '#f5c6cb' : '#c3e6cb'}`,
          }}
        >
          {message}
        </div>
      )}

      {/* Vardiya Ekleme Formu */}
      <div style={{ marginBottom: '30px', border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
        <h2>Yeni Vardiya Ekle</h2>
        <form onSubmit={handleSubmit}>
          {/* User ID (Cypress testi için ID eklendi) */}
          <div style={{ marginBottom: '10px' }}>
            <label>
              Kullanıcı ID:
              <input 
                type="number" 
                value={userId} 
                onChange={(e) => setUserId(parseInt(e.target.value))}
                required
                id="user-id" 
                style={{ marginLeft: '10px', padding: '5px', border: '1px solid #ccc' }}
              />
            </label>
          </div>
          
          {/* Vardiya Adı (Cypress testi için ID eklendi) */}
          <div style={{ marginBottom: '10px' }}>
            <label>
              Vardiya Adı:
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required
                id="shift-name" 
                style={{ marginLeft: '10px', padding: '5px', border: '1px solid #ccc' }}
              />
            </label>
          </div>

          {/* Başlangıç Saati (Cypress testi için ID eklendi) */}
          <div style={{ marginBottom: '10px' }}>
            <label>
              Başlangıç Zamanı:
              <input 
                type="datetime-local" 
                value={startTime} 
                onChange={(e) => setStartTime(e.target.value)} 
                required
                id="start-time" 
                style={{ marginLeft: '10px', padding: '5px', border: '1px solid #ccc' }}
              />
            </label>
          </div>

          {/* Bitiş Saati (Cypress testi için ID eklendi) */}
          <div style={{ marginBottom: '20px' }}>
            <label>
              Bitiş Zamanı:
              <input 
                type="datetime-local" 
                value={endTime} 
                onChange={(e) => setEndTime(e.target.value)} 
                required
                id="end-time" 
                style={{ marginLeft: '10px', padding: '5px', border: '1px solid #ccc' }}
              />
            </label>
          </div>

          <button type="submit" id="submit-shift" // Cypress testi için ID eklendi
             style={{ padding: '10px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
            Vardiya Ekle
          </button>
        </form>
      </div>

      {/* Vardiya Listesi (Cypress testi için ID eklendi) */}
      <h2>Mevcut Vardiyalar</h2>
      {shifts.length === 0 ? (
        <p>Henüz eklenmiş vardiya bulunmamaktadır.</p>
      ) : (
        <table id="shift-table" style={{ width: '100%', borderCollapse: 'collapse' }}> 
          <thead>
            <tr style={{ backgroundColor: '#f2f2f2' }}>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Adı</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Kullanıcı ID</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Başlangıç</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Bitiş</th>
            </tr>
          </thead>
          <tbody>
            {shifts.map((shift) => (
              <tr key={shift.id} data-shift-id={shift.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{shift.name}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{shift.user_id}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{new Date(shift.start_time).toLocaleString()}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{new Date(shift.end_time).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}