import React, { useEffect, useState } from 'react';

const Artisan_Description = ({artisan}) => {
    const [user, setUser] = useState(null);

    // ✅ Load user from localStorage
    useEffect(() => {
        if (artisan) {
            setUser(artisan);
        } else {
            const storedUser = JSON.parse(localStorage.getItem("user"));
            setUser(storedUser);
        }
    }, [artisan]);


    if (!user) return null;

    return (
        <div className='p-4 lg:px-64 lg:text-lg'>
            <p className='font-bold'>Short description of service</p>
            <p>{user.short_desc}</p>
            <hr className='my-3 text-gray-300' />

            <p className='font-bold mb-2'>Longer description of service</p>
            <p>{user.long_desc}</p>
            <hr className='mt-4 text-gray-300' />
        </div>
    );
};

export default Artisan_Description;
