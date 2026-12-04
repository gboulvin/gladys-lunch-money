# Lunch Money

Track your [Lunch Money](https://lunchmoney.app) budget in Gladys: monthly figures, account balances, alerts and a dashboard widget. The integration only reads your data, through the Lunch Money cloud API.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Lunch Money** and click **Install**.
3. Wait for the container to start: the integration appears in the list.

## Configuration

In Lunch Money, open **Settings > Developers** and create an access token. In the **Configuration** tab of the integration, paste it in **API key**, save, then click **Test the connection**. The refresh interval (5 minutes minimum, 15 by default) sets how often Lunch Money is read.

## Devices

Open the **Discovery** tab and add the **Lunch Money budget** device. It holds four read-only values: budgeted, spent and remaining for the current month (budgeted categories only, in your primary currency), and the net balance of your accounts (credit and loan accounts count negatively). Once Lunch Money has been read, the values update at the configured interval.

## Scenes and dashboards

**Triggers**: _Budget exceeded_ (a category goes over its monthly budget; optional category filter; variables `category`, `budgeted`, `spent`) and _New transactions to review_ (variables `count`, `new_count`). They fire when the situation changes, never at every refresh.

**Action**: _Refresh the budget_ reads Lunch Money now and returns `remaining`, `spent`, `over_budget_count` and `uncleared_count` to the next actions of the scene.

**Widget**: _Budget overview_ shows the remaining budget, the net balance, the categories over budget, the transactions to review and a _Refresh_ button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-lunch-money/issues). Never post your API key.
