export function addEventListenerWithLog(
  element,
  type,
  handler,
  options,
  payload = {}
) {
  const wrappedHandler = (event) => {
    const logPayload = {
      type,
      timestamp: Date.now(),
      target: event.target?.tagName || 'UNKNOWN',
      payload
    };

    // Send to backend
    fetch('http://localhost:3456/api/log-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logPayload)
    }).catch(() => {
      console.error('Failed to send log');
      // Silent fail – avoid breaking the app
    });

    handler(event);
  };
  
  element.addEventListener(type, wrappedHandler, options);
}
