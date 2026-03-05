
async function test() {
    console.log('Testing /api/register/complete...');
    try {
        const res = await fetch('http://localhost:3003/api/register/complete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                stageName: 'TestUser',
                profilePhoto: 'https://res.cloudinary.com/demo/image/upload/sample.jpg'
            })
        });
        const status = res.status;
        const text = await res.text();
        console.log('Status:', status);
        console.log('Response:', text.substring(0, 500));
        if (text.trim().startsWith('<!DOCTYPE')) {
            console.error('FAIL: Received HTML instead of JSON');
        } else {
            console.log('SUCCESS: Received JSON response (or at least non-HTML)');
        }
    } catch (err) {
        console.error('Fetch Error:', err.message);
    }
}
test();
