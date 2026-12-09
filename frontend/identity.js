function sc29Fetch(path, body) {
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 15000);
  return fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'same-origin',
    signal: controller.signal,
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  })
    .then(async (response) => {
      let data;
      try {
        data = await response.json();
      } catch {
        throw Object.assign(new Error('network'), { code: 'network', status: response.status });
      }
      if (!response.ok)
        throw Object.assign(new Error(data.error || 'network'), {
          code: data.error || 'network',
          status: response.status,
        });
      return data;
    })
    .catch((error) => {
      if (error.name === 'AbortError') throw Object.assign(new Error('network'), { code: 'network' });
      throw error;
    })
    .finally(() => clearTimeout(timer));
}

export { sc29Fetch };
