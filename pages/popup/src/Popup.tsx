import React, { useEffect, useState } from 'react';
// import { Settings } from './types';

interface Config {
  numSkips: number;
  skipDelay: number;
  previewDelay: number;
  displayAll: boolean;
  leaveItOn: boolean;
}

const defaultConfig: Config = {
  numSkips: 3,
  skipDelay: 600,
  previewDelay: 500,
  displayAll: false,
  leaveItOn: false,
};

const Popup: React.FC = () => {
  const [config, setConfig] = useState<Config>(defaultConfig);

  useEffect(() => {
    // Load the value from chrome.storage when the component mounts
    chrome.storage.sync.get(['ext-thumb-config'], result => {
      if (result['ext-thumb-config']) {
        setConfig(result['ext-thumb-config']);
      }
    });
  }, []);

  const handleChange = (key: keyof Config, value: any) => {
    setConfig(prev => {
      const newSettings = { ...prev, [key]: value };
      // Save the new config to chrome.storage
      chrome.storage.sync.set({ 'ext-thumb-config': newSettings }, () => {
        console.log('Settings saved:', newSettings);
      });
      return newSettings;
    });
  };

  return (
    <div className="popup-container">
      <h1 className="popup-title">Settings</h1>
      <div>
        <label className="popup-label">
          Number of Skips: <b>{config.numSkips}</b>
          <input
            type="range"
            min="0"
            max="10"
            className="popup-range"
            value={config.numSkips}
            onChange={e => handleChange('numSkips', Number(e.target.value))}
          />
          {/* <span className="popup-value">{config.numSkips}</span> */}
        </label>
      </div>
      <div>
        <label className="popup-label">
          Interval: <b>{config.skipDelay} ms</b>
          <input
            type="range"
            min="300"
            max="4000"
            step="100" // Set step to 100ms
            className="popup-range"
            value={config.skipDelay}
            onChange={e => handleChange('skipDelay', Number(e.target.value))}
          />
          {/* <span className="popup-value">{config.interval} ms</span> */}
        </label>
      </div>
      <div>
        <label className="popup-label">
          Preview Delay: <b>{config.previewDelay} ms</b>
          <input
            type="range"
            min="0"
            max="2500"
            step="100" // Set step to 100ms
            className="popup-range"
            value={config.previewDelay}
            onChange={e => handleChange('previewDelay', Number(e.target.value))}
          />
          {/* <span className="popup-value">{config.interval} ms</span> */}
        </label>
      </div>
      <div>
        <label className="popup-label">
          Display All(page reload required) :
          <input
            type="checkbox"
            className="popup-checkbox"
            checked={config.displayAll}
            onChange={e => handleChange('displayAll', e.target.checked)}
          />
        </label>
      </div>
      <div>
        <label className="popup-label">
          Leave It On:
          <input
            type="checkbox"
            className="popup-checkbox"
            checked={config.leaveItOn}
            onChange={e => handleChange('leaveItOn', e.target.checked)}
          />
        </label>
      </div>
      {/* Removed the Save button */}
    </div>
  );
};

export default Popup;
