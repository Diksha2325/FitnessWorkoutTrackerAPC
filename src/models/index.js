const User = require('./User');
const Activity = require('./Activity');
const Goal = require('./Goal');
const sequelize = require('../db/config');

// Define relationships
User.hasMany(Activity, { foreignKey: 'userId' });
Activity.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Goal, { foreignKey: 'userId' });
Goal.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
  sequelize,
  User,
  Activity,
  Goal
};