import React, { useState, useEffect } from 'react';

interface thumbInterface {
  id: number; //14228
  num_total_storyboards: number; //1
  sequence: number; // 0
  url: string; // https://git-storyboards-2.pages.dev/images/overflow-season-1-720p-v1x.jpg
  frame_width: number; //160
  frame_height: number; //90
  num_total_frames: number; //180,
  num_horizontal_frames: number; //5
  num_vertical_frames: number; //36
}

export default function Thumb({ thumbObj, config }) {
  // Offset state for each div
  const [offset, setOffset] = useState({
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
    x3: 0,
    y3: 0,
    counter: 0,
    numWraps: 0,
  });

  function getOffsetsForIndex(l_offset: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    x3: number;
    y3: number;
    counter: number;
    numWraps: number;
  }): [number, number] {
    if (l_offset.counter >= thumbObj.num_total_frames) {
      ++l_offset.numWraps;
      l_offset.counter = l_offset.numWraps % (config.numSkips + 1);
    }

    const y = Math.floor(l_offset.counter / thumbObj.num_horizontal_frames);
    const x = l_offset.counter % thumbObj.num_horizontal_frames;

    l_offset.counter += config.numSkips + 1;
    return [-1 * x * thumbObj.frame_width, -1 * y * thumbObj.frame_height];
  }

  function updateOffsets() {
    setOffset(prevOffset => {
      const newOffset = { ...prevOffset };
      [newOffset.x1, newOffset.y1] = getOffsetsForIndex(newOffset);
      [newOffset.x2, newOffset.y2] = getOffsetsForIndex(newOffset);
      [newOffset.x3, newOffset.y3] = getOffsetsForIndex(newOffset);
      return newOffset;
    });
  }

  useEffect(() => {
    updateOffsets();
    // console.log('Thumb has been created (mounted)');
    const interval = setInterval(() => {
      // console.log('updateOffsets called');
      updateOffsets();
    }, config.skipDelay);

    return () => {
      // console.log('Thumb has been destroyed (unmounted)');
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="thumb-component">
      <div
        className="storyboard-newtab-button"
        title="Open stoyboard in new tab"
        onClick={event => {
          window.open(thumbObj.url, '_blank'); // Open the link in a new tab

          if (event.stopPropagation) {
            event.stopPropagation();
            event.preventDefault();
          }
          return false;
        }}>
        ↗
      </div>
      <div className="storyboard-thumbs-container">
        {/* First div */}
        <div
          style={{
            background: `transparent url("${thumbObj.url}") ${offset.x1}px ${offset.y1}px no-repeat`,
            width: '160px',
            height: '90px',
            borderRadius: '10px',
            // flex: 1,
            // justifyContent: "center",
            // alignItems: "center"
          }}></div>

        {/* Second div */}
        <div
          style={{
            background: `transparent url("${thumbObj.url}") ${offset.x2}px ${offset.y2}px no-repeat`,
            width: '160px',
            height: '90px',
            borderRadius: '10px',
            // flex: 1,
            // justifyContent: "center",
            // alignItems: "center"
          }}></div>

        {/* Third div */}
        <div
          style={{
            background: `transparent url("${thumbObj.url}") ${offset.x3}px ${offset.y3}px no-repeat`,
            width: '160px',
            height: '90px',
            borderRadius: '10px',
            // flex: 1,
            // justifyContent: "center",
            // alignItems: "center"
          }}></div>
      </div>
    </div>
  );
}
