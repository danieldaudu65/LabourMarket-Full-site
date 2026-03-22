const { Server } = require('socket.io');
require("dotenv").config();

const { singleChatSendMessage } = require("./websockets/single_chat");
const { initiateCall, acceptCall, endCall } = require('./websockets/call');
const { helpFeedbackChat } = require('./websockets/help_feedback');

let io;
const HttpServer = (httpServer) => {
  io = new Server(httpServer);
  io.on('connection', socket => {
    console.log('A user connected');


    /**
     * Socket for personal chat
     */
    socket.on('send-message', (message, callback) => {
      singleChatSendMessage(message, socket, io, callback);
    });


    // socket for help and feedback
    socket.on('help-feedback', message => {
      helpFeedbackChat(message, socket, io);
    });

    // socket to initiate call
    socket.on('initiate-call', message => {
      initiateCall(message, socket, io);
    });

    // socket to accept call
    socket.on('accept-call', message => {
      acceptCall(message, socket, io);
    });

    // scoket to end call
    socket.on('end-call', message => {
      endCall(message, socket, io);
    });

    // socket to leave room
    socket.on('leave-room', (room) => {
      socket.leave(room.conversation_id);
      io.to(room.conversation_id).emit(`exit-room-message`, `${room.username} left the group`);
    });

    // handle disconnect
    socket.on('disconnect', () => {
      console.log('A user disconneted');
    });

    // error handling
    socket.on('error', (error) => {
      console.error('Socket.IO Error:', error);
    });
  });

}

// function to return file on single message (I'm the one using this so ignore)
const returnFileSingleMessage = (img_details, token) => {
  try {
    // send details
    io.sockets.emit(`receive-message-${img_details.conversation_id}`, { status: "ok", msg: "message sent", message: img_details });
  } catch (e) {
    console.log(e);
    // send error message to all sockets that belong to that room with the same conversation id
    io.to(token).emit(`receive-error-message`, e.message);
  }
}

/**
 * 
 * @param {string} ref - payment reference
 * @param {*} status - payment status
 */
const returnPaymentStatus = (ref, status) => {
  try {
    // send details
    io.sockets.emit(`receive-payment-status-${ref}`, { status: "ok", msg: "attemtpted", payment_status: status });
  } catch (e) {
    console.log(e);
    // send error message to all sockets that belong to that room with the same conversation id
    io.to(payment_id).emit(`receive-error-message`, e.message);
  }
}

/**
 * @param {string} target - the particular event you want to notify admin about
 * eg: new report or new help and feedback or new verification request
 * @param {number} noti_count - the number of unread notifications for that particular event
 */
function adminNoti(target, noti_count) {
  try {
    console.log(target, noti_count);
    // notify the website
    io.sockets.emit(`admin-push-notification-${target}`, { status: "ok", msg: "new notification", noti_count });
  } catch (e) {
    console.log(e);
    // send error message to all sockets that belong to that room with the same conversation id
    io.to('admin-noti').emit(`notification-message`, e.message);
  }
}

module.exports = {
  HttpServer,
  returnFileSingleMessage,
  returnPaymentStatus,
  adminNoti
}