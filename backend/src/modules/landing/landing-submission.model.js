'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('@connections/sequelize');

const LandingShareProblem = sequelize.define(
  'LandingShareProblem',
  {
    id: {
      type: DataTypes.BIGINT.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    uuid: {
      type: DataTypes.STRING(36),
      allowNull: false,
      unique: true,
    },
    /** interested = step 1 only, submitted = both steps. */
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'submitted',
    },

    // Step 1
    name: {
      type: DataTypes.STRING(160),
      allowNull: false,
    },
    company: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    role: {
      type: DataTypes.STRING(120),
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    persona: {
      type: DataTypes.STRING(40),
      allowNull: true,
    },
    goal: {
      type: DataTypes.STRING(40),
      allowNull: true,
    },
    heardFrom: {
      type: DataTypes.STRING(40),
      allowNull: true,
      field: 'heard_from',
    },
    heardFromOther: {
      type: DataTypes.STRING(160),
      allowNull: true,
      field: 'heard_from_other',
    },

    // Step 2
    businessType: {
      type: DataTypes.STRING(160),
      allowNull: true,
      field: 'business_type',
    },
    runningFor: {
      type: DataTypes.STRING(40),
      allowNull: true,
      field: 'running_for',
    },
    teamSize: {
      type: DataTypes.STRING(40),
      allowNull: true,
      field: 'team_size',
    },
    problem: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    blocker: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },
    helpNeeded: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'help_needed',
    },
    helpNeededOther: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'help_needed_other',
    },
    timeline: {
      type: DataTypes.STRING(40),
      allowNull: true,
    },

    // Only filled on rows from the earlier pay-first form.
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    paymentReference: {
      type: DataTypes.STRING(64),
      allowNull: true,
      field: 'payment_reference',
    },
    ideaStage: {
      type: DataTypes.STRING(32),
      allowNull: true,
      field: 'idea_stage',
    },
    blockerOther: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '',
      field: 'blocker_other',
    },
    projectTypes: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'project_types',
    },
    projectTypeOther: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '',
      field: 'project_type_other',
    },
    readyPlan: {
      type: DataTypes.JSON,
      allowNull: true,
      field: 'ready_plan',
    },
    messageText: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
      field: 'message_text',
    },

    source: {
      type: DataTypes.STRING(80),
      allowNull: false,
      defaultValue: 'imready-admin-landing',
    },
  },
  {
    tableName: 'landing_share_problems',
  },
);

module.exports = LandingShareProblem;
