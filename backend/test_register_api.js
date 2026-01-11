import fetch from 'node-fetch';

const testRegister = async () => {
    console.log('Testing Registration API...');
    try {
        const response = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'API Test User',
                email: 'apitest@example.com',
                password: 'password123',
                hiringAs: 'Staffing Agency',
                phoneNumber: '1234567890',
                countryCode: '+1',
                agreedToTerms: true
            })
        });

        const data = await response.json();
        console.log('Status Code:', response.status);
        console.log('Response:', data);

    } catch (error) {
        console.error('❌ Request Failed. Is the backend server running on port 5000?');
        console.error(error.message);
    }
};

testRegister();
