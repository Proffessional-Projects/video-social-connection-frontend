export function loadGoogleScript(apiKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.getElementById('google-maps-script')) {
      resolve()
      return
    }

    const script = document.createElement('script')
    script.id = 'google-maps-script'
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
    script.async = true

    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Google Maps failed to load'))

    document.body.appendChild(script)
  })
}
