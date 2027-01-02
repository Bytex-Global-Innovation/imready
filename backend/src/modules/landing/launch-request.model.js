'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('@connections/sequelize');

/** Submissions from the "Launch your industry project" form in the landing hero. */
const LandingLaunchRequest = sequelize.define(
  'LandingLaunchRequest',
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    uuid: { type: DataTypes.STRING(36), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    phone: { type: DataTypes.STRING(40), allowNull: false },
    company: { type: DataTypes.STRING(200), allowNull: false },
    solutionType: {
      type: DataTypes.STRING(60),
      allowNull: false,
      field: 'solution_type',
    },
    problem: { type: DataTypes.TEXT, allowNull: false },
  },
  { tableName: 'landing_launch_requests' },
);

module.exports = LandingLaunchRequest;
