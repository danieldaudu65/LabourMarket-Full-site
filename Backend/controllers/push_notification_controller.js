const pushNotificationService = require("../services/push_notification_service");

//function to send notification to all users
exports.sendNotification = () => {
    let message = {
        app_id: process.env.ONE_SIGNAL_APP_ID,
        //message/notification to be sent
        contents: { "en": "Test Push Notification" },
        included_segments: ["All"],
        content_available: true,
        small_icon: "ic_notification_icon",
        data: {
            PushTitle: "CUSTOM NOTIFICATION"
        },
    };



    
    pushNotificationService.sendNotification(message, (error, results) => {
        if (error) {
            return console.log('Error sending message', error);
        }
        return console.log('Success', results);
    });
};

//function to send notification to particular device(s)
exports.sendNotificationToDevice = (devices, user_img, notiTitle, notiSubtitle, data, os_type) => {
    if (os_type !== "android") return;

    // const android_channel_id = "df363265-19c4-453f-8e6e-39538ce71a08";

    let message = {
        app_id: os_type === "android" ? process.env.ONE_SIGNAL_APP_ID : process.env.ONE_SIGNAL_IOS_APP_ID,
        //message/notification to be sent
        headings: { 'en': notiTitle },
        contents: { "en": notiSubtitle },
        large_icon: "",
        big_picture: user_img,
        huawei_big_picture: user_img,
        included_segments: ["include_player_ids"],
        data: {
            PushTitle: "CUSTOM NOTIFICATION",
            ...data
        },
        huawei_msg_type: 'message',
        ios_badgeType: 'Increase',
        ios_badgeCount: 1,
        thread_id: data.noti_type,
        // android_channel_id: android_channel_id,
        android_sound: "heurekka_activity",
        android_group: "android_notifications",
        android_group_message: {
            "en": "New unread notifications"
        },
        ios_thread_id: "ios_notifications",
        /**
         * the body will be the id of the target device(s)
         * and it is gotten from the flutter app of the target device

         * eg:
         * {
         *  "devices": ["f8f11390-7748-11ec-be86-36f1e07b2d74"]
         * }
         **/

        include_player_ids: devices,
        content_available: true,
        small_icon: "ic_notification_icon"
        // data: {
        //     PushTitle: "CUSTOM NOTIFICATION"
        // }
    };

    pushNotificationService.sendNotification(message, (error, results) => {
        if (error) {
            return console.log('Error sending message', error);
        }
        return console.log('Success', results);
    }, os_type === "android" ? process.env.ONE_SIGNAL_API_KEY : process.env.ONE_SIGNAL_IOS_API_KEY);
};