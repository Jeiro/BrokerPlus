import React, { useState } from 'react';
import { testSupabaseConnection } from '../lib/supabaseTest';
import { AlertCircle, CheckCircle, Loader } from 'lucide-react';

/**
 * DebugPanel Component
 * 
 * Use this component during development to diagnose authentication issues
 * Add it to the Login or Register pages to see real-time diagnostics
 * 
 * Usage in Login.jsx or Register.jsx:
 * import { DebugPanel } from '@/components/shared/DebugPanel';
 * 
 * Then add to JSX:
 * {process.env.NODE_ENV === 'development' && <DebugPanel />}
 */

export const DebugPanel = ({ showByDefault = false }) => {
  const [isOpen, setIsOpen] = useState(showByDefault);
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [connectionLoading, setConnectionLoading] = useState(false);
  const [connectionLogs, setConnectionLogs] = useState([]);

  const handleTestConnection = async () => {
    setConnectionLoading(true);
    setConnectionLogs([]);
    
    // Capture console logs
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;
    
    const logs = [];
    
    console.log = (...args) => {
      logs.push({ type: 'log', message: args.join(' ') });
      originalLog(...args);
    };
    
    console.error = (...args) => {
      logs.push({ type: 'error', message: args.join(' ') });
      originalError(...args);
    };
    
    console.warn = (...args) => {
      logs.push({ type: 'warn', message: args.join(' ') });
      originalWarn(...args);
    };

    try {
      const result = await testSupabaseConnection();
      setConnectionStatus(result);
    } catch (error) {
      logs.push({ type: 'error', message: `Unexpected error: ${error.message}` });
      setConnectionStatus(false);
    } finally {
      console.log = originalLog;
      console.error = originalError;
      console.warn = originalWarn;
      setConnectionLoading(false);
      setConnectionLogs(logs);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium transition-colors"
      >
        {isOpen ? '✕ Debug' : '🔧 Debug'}
      </button>

      {isOpen && (
        <div className="absolute bottom-12 right-0 w-96 max-h-96 bg-gray-900 text-white rounded-lg shadow-2xl border border-purple-500 p-4 overflow-y-auto">
          <h3 className="font-bold text-lg mb-4 text-purple-300">🔧 Database Connection Debug</h3>

          <button
            onClick={handleTestConnection}
            disabled={connectionLoading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white px-4 py-2 rounded mb-4 flex items-center justify-center gap-2 font-medium"
          >
            {connectionLoading && <Loader className="w-4 h-4 animate-spin" />}
            {connectionLoading ? 'Testing...' : '🧪 Test Connection'}
          </button>

          {connectionStatus !== null && (
            <div className={`mb-4 p-3 rounded flex items-start gap-2 ${
              connectionStatus 
                ? 'bg-green-900/30 border border-green-500' 
                : 'bg-red-900/30 border border-red-500'
            }`}>
              {connectionStatus ? (
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              )}
              <div className="text-sm">
                {connectionStatus ? (
                  <p className="text-green-300">✅ Connection successful! All tables exist.</p>
                ) : (
                  <div className="text-red-300">
                    <p className="font-bold mb-1">❌ Connection issue detected</p>
                    <p className="text-xs">Check the logs below for details</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {connectionLogs.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-bold text-gray-300 mb-2">📋 Logs:</h4>
              <div className="bg-gray-800 p-3 rounded text-xs font-mono space-y-1 max-h-40 overflow-y-auto">
                {connectionLogs.map((log, idx) => (
                  <div key={idx} className={
                    log.type === 'error' ? 'text-red-400' : 
                    log.type === 'warn' ? 'text-yellow-400' :
                    'text-gray-300'
                  }>
                    {log.message}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-xs text-gray-400 border-t border-gray-700 pt-3">
            <p className="mb-2"><strong>Next Steps if connection fails:</strong></p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Go to supabase.com/dashboard</li>
              <li>Open broker-platform-plus project</li>
              <li>Go to SQL Editor</li>
              <li>Run supabase_schema.sql</li>
              <li>Refresh this page</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
};

export default DebugPanel;
