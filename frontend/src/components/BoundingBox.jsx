import { useState } from 'react';

// Roboflow gives CENTER x,y in pixels.
// Google Vision gives TOP-LEFT x,y as 0 to 1 values.
const getBox = (d, source, nw, nh) => {
  const { x, y, width, height } = d.bbox;
  if (source === 'google_vision') {
    return { left: x * nw, top: y * nh, w: width * nw, h: height * nh };
  }
  return { left: x - width / 2, top: y - height / 2, w: width, h: height };
};

export default function BoundingBox({ src, detections = [], source }) {
  const [size, setSize] = useState({ w: 0, h: 0 });

  return (
    <div className="relative inline-block max-w-full">
      <img
        src={src}
        alt="Analysis"
        className="rounded-xl max-h-96 block"
        onLoad={(e) =>
          setSize({ w: e.target.naturalWidth, h: e.target.naturalHeight })
        }
      />
      {size.w > 0 &&
        detections.map((d, i) => {
          const b = getBox(d, source, size.w, size.h);
          const bad = /^no[-_ ]/i.test(d.class);
          return (
            <div
              key={i}
              className={`absolute border-2 ${
                bad ? 'border-red-500' : 'border-green-400'
              }`}
              style={{
                left: `${(b.left / size.w) * 100}%`,
                top: `${(b.top / size.h) * 100}%`,
                width: `${(b.w / size.w) * 100}%`,
                height: `${(b.h / size.h) * 100}%`,
              }}
            >
              <span
                className={`absolute -top-5 left-0 text-xs px-1 text-white whitespace-nowrap ${
                  bad ? 'bg-red-500' : 'bg-green-500'
                }`}
              >
                {d.class} {d.confidence}%
              </span>
            </div>
          );
        })}
    </div>
  );
}