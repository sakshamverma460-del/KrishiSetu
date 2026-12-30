module.exports = function (io) {
  io.on('connection', (socket) => {
    socket.on('join_centre', (centreId) => {
      socket.join(`centre_${centreId}`);
    });
    socket.on('join_farmer', (farmerId) => {
      socket.join(`farmer_${farmerId}`);
    });
    socket.on('leave_centre', (centreId) => {
      socket.leave(`centre_${centreId}`);
    });
    socket.on('disconnect', () => {});
  });
};
