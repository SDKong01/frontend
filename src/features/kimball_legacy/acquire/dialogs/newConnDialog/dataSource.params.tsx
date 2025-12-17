
interface ifieldParam {
    name: string;
    label: string;
    type: string;
    placeholder?: string;
    required?: boolean;
    helperText?: string;
    options?: { label: string; value: string }[];
    defaultValue?: string | number | boolean;
}

type iDataSourceParams = {
    [key: string]: ifieldParam[];
}

export const DataSourcesParams: iDataSourceParams = {
    minio: [
        {
            name: "connection_name",
            label: "Connection Name",
            type: "text",
            defaultValue: "minio_conn"
        },
        {
            name: "endpoint",
            label: "Endpoint",
            type: "text",
            defaultValue: "http://localhost:9000"
        },
        {
            name: "access_key",
            label: "Access Key",
            type: "text",
            defaultValue: ""
        },
        {
            name: "secret_key",
            label: "Secret Key",
            type: "password",
            defaultValue: ""
        },
        {
            name: "secure",
            label: "Secure Connection (SSL)",
            type: "checkbox",
            defaultValue: false
        }
    ],
    s3: [
        {
            name: "connection_name",
            label: "Connection Name",
            type: "text",
            defaultValue: ""
        },
        {
            name: "access_key",
            label: "Access Key",
            type: "password",
            defaultValue: ""
        },
        {
            name: "secret_key",
            label: "Secret Key",
            type: "password",
            defaultValue: ""
        },
        {
            name: "region_name",
            label: "Region Name",
            type: "text",
            defaultValue: "us-east-1"
        },
        {
            name: "bucket_name",
            label: "Bucket Name",
            type: "text",
            defaultValue: "my-bucket"
        },
        // {
        //     name: "secure",
        //     label: "Secure Connection (SSL)",
        //     type: "checkbox",
        //     defaultValue: false
        // }
    ],
    mongodb: [
        {
            name: "connection_name",
            label: "Connection Name",
            type: "text",
            defaultValue: "mongo_db_conn"
        },
        {
            name: "url",
            label: "URL",
            type: "password",
            defaultValue: ""
        }
    ]
}