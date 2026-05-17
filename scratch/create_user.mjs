import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function createAdmin() {
  const email = 'admin@momo.com'
  const password = 'momo1234'

  console.log(`Attempting to create user: ${email}`)
  console.log(`URL: ${supabaseUrl}`)

  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`
      },
      body: JSON.stringify({
        email,
        password,
        email_confirm: true
      })
    })

    const text = await response.text()
    console.log('Status:', response.status)
    console.log('Response text:', text)

    try {
      const json = JSON.parse(text)
      if (response.ok) {
        console.log('User created successfully:', json.id)
      } else {
        console.error('Error creating user:', json)
      }
    } catch (e) {
      console.error('Failed to parse JSON response')
    }
  } catch (err) {
    console.error('Fetch error:', err)
  }
}

createAdmin()
