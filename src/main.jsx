import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// 1. Bootstrap CSS इम्पोर्ट करें (पहले लोड होता है)
import 'bootstrap/dist/css/bootstrap.min.css';

// 2. Custom SCSS/CSS इम्पोर्ट करें (Bootstrap के बाद लोड होता है ताकि उसे ओवरराइड किया जा सके)
// सुनिश्चित करें कि यह फ़ाइल path सही है।
import './styles/custom.scss'; 
import './index.css';

// 3. AuthProvider को इम्पोर्ट करें (जो हमने Step 3 में Firebase Authentication के लिए बनाया था)
import { AuthProvider } from './context/AuthContext.jsx'; 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* AuthProvider पूरे App को रैप करता है ताकि हम कहीं भी login status चेक कर सकें */}
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
);