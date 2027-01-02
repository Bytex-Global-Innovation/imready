'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('@connections/sequelize');

/** Anonymous clicks on the landing page call-to-action buttons. */
const LandingClickEvent = sequelize.define(
  'LandingClickEvent',
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    event: { type: DataTypes.STRING(40), allowNull: false },
    placement: { type: DataTypes.STRING(40), allowNull: false },
    visitorId: {
      type: DataTypes.STRING(36),
      allowNull: false,
      field: 'visitor_id',
    },
  },
  { tableName: 'landing_click_events' },
);

module.exports = LandingClickEvent;
