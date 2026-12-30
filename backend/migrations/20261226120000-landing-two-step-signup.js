'use strict';

/**
 * Two-step landing signup.
 * Step 1 stores a lead (status = interested), step 2 completes it (submitted).
 * Columns only the old paid form filled in become nullable so its rows survive.
 */
const TABLE = 'landing_share_problems';

const newColumns = (Sequelize) => ({
  // Every row that exists before this migration was a complete submission.
  status: {
    type: Sequelize.STRING(20),
    allowNull: false,
    defaultValue: 'submitted',
  },
  role: { type: Sequelize.STRING(120), allowNull: true },
  heard_from: { type: Sequelize.STRING(40), allowNull: true },
  heard_from_other: { type: Sequelize.STRING(160), allowNull: true },
  business_type: { type: Sequelize.STRING(160), allowNull: true },
  running_for: { type: Sequelize.STRING(40), allowNull: true },
  team_size: { type: Sequelize.STRING(40), allowNull: true },
  help_needed: { type: Sequelize.JSON, allowNull: true },
  help_needed_other: { type: Sequelize.STRING(255), allowNull: true },
  timeline: { type: Sequelize.STRING(40), allowNull: true },
});

const relaxedColumns = (Sequelize) => ({
  email: Sequelize.STRING(255),
  payment_reference: Sequelize.STRING(64),
  idea_stage: Sequelize.STRING(32),
  problem: Sequelize.TEXT,
  blocker: Sequelize.STRING(64),
  project_types: Sequelize.JSON,
  ready_plan: Sequelize.JSON,
});

module.exports = {
  async up(queryInterface, Sequelize) {
    const existing = await queryInterface.describeTable(TABLE);

    for (const [name, definition] of Object.entries(newColumns(Sequelize))) {
      if (!existing[name]) {
        await queryInterface.addColumn(TABLE, name, definition);
      }
    }

    for (const [name, type] of Object.entries(relaxedColumns(Sequelize))) {
      await queryInterface.changeColumn(TABLE, name, { type, allowNull: true });
    }
  },

  async down(queryInterface, Sequelize) {
    const existing = await queryInterface.describeTable(TABLE);

    for (const [name, type] of Object.entries(relaxedColumns(Sequelize))) {
      const empty = type === Sequelize.JSON ? 'JSON_ARRAY()' : "''";
      await queryInterface.sequelize.query(
        `UPDATE ${TABLE} SET ${name} = ${empty} WHERE ${name} IS NULL`,
      );
      await queryInterface.changeColumn(TABLE, name, { type, allowNull: false });
    }

    for (const name of Object.keys(newColumns(Sequelize))) {
      if (existing[name]) await queryInterface.removeColumn(TABLE, name);
    }
  },
};
