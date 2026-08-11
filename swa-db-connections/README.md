# Database Connections for Azure Static Web Apps

This directory contains configuration files for connecting to Azure Cosmos DB from Azure Static Web Apps.

## Files

- `staticwebapp.database.config.json`: Configuration file for the database connection
- `schema.json`: Schema file for the database

## Configuration

The database connection is configured in the `staticwebapp.config.json` file in the root directory of the project.

```json
"database": {
  "connectionStringSettingName": "COSMOS_CONNECTION_STRING",
  "connectionConfigFile": "swa-db-connections/staticwebapp.database.config.json",
  "schemaFile": "swa-db-connections/schema.json"
}
```

## Connection String

The connection string is stored in the `COSMOS_CONNECTION_STRING` environment variable, which is configured in the `staticwebapp.config.json` file.

```json
"appSettings": {
  "COSMOS_CONNECTION_STRING": "AccountEndpoint=https://stocksapp-cosmos.documents.azure.com:443/;AccountKey=KEY_DA_AGGIUNGERE;"
}
```