const { DataTypes } = require('sequelize');
const sequelize = require('../utils/connectDB');

const User = sequelize.define(
    'User',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        username: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        email: {
            type: DataTypes.STRING(255),
            allowNull: false,
            unique: true
        },
        phone: {
            type: DataTypes.STRING(20),
            allowNull: false
        }
    },
    {
        tableName: 'User',
        freezeTableName: true
    }
);

module.exports = User;
