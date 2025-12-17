# KAINAM CLICKHOUSE VPC - Complete Network Information

**VPC ID:** `vpc-0244b355d639ec0f3`  
**CIDR Block:** `10.20.0.0/16`  
**Region:** `us-east-2` (Ohio)  
**State:** Available  
**Project:** kainam  
**Environment:** dev

---

## Subnets

### Public Subnets
| Subnet ID | Name | CIDR | AZ | Map Public IP |
|-----------|------|------|----|--------------| 
| `subnet-0f02c2ff99bfa4ae9` | KAINAM-CLICKHOUSE-Public-1a | `10.20.1.0/24` | us-east-2a | ✅ Yes |

### Private Subnets
| Subnet ID | Name | CIDR | AZ | Map Public IP |
|-----------|------|------|----|--------------|
| `subnet-01d2c2883689630ea` | KAINAM-CLICKHOUSE-Private-1a | `10.20.2.0/24` | us-east-2a | ❌ No |
| `subnet-0cc747cfb8a43268e` | KAINAM-CLICKHOUSE-Private-2b | `10.20.3.0/24` | us-east-2b | ❌ No |

---

## NAT Gateway

| NAT Gateway ID | Name | State | Subnet | Public IP | Private IP |
|----------------|------|-------|--------|-----------|------------|
| `nat-07af2cba6905c324c` | KAINAM-CLICKHOUSE-NAT | available | `subnet-0f02c2ff99bfa4ae9` (Public) | `13.58.127.195` | `10.20.1.145` |

**Elastic IP:** `13.58.127.195` (eipalloc-07759b7fd7165807d)

---

## Internet Gateway

| IGW ID | Name | State | VPC |
|--------|------|-------|-----|
| `igw-03db1c9edea3cc30a` | KAINAM-CLICKHOUSE-VPC-IGW | available | `vpc-0244b355d639ec0f3` |

---

## Route Tables

### Public Route Table
**Route Table ID:** `rtb-0f33fa01ad09764e8`  
**Name:** KAINAM-CLICKHOUSE-Public-RT  
**Associated Subnets:** `subnet-0f02c2ff99bfa4ae9` (Public-1a)

**Routes:**
- `10.20.0.0/16` → `local` (VPC local)
- `0.0.0.0/0` → `igw-03db1c9edea3cc30a` (Internet Gateway)

### Private Route Table
**Route Table ID:** `rtb-0eb816ad2b1865f5a`  
**Name:** KAINAM-CLICKHOUSE-Private-RT  
**Associated Subnets:** 
- `subnet-0cc747cfb8a43268e` (Private-2b)
- `subnet-01d2c2883689630ea` (Private-1a)

**Routes:**
- `10.10.0.0/16` → `local` (VPC peering to APP VPC)
- `10.20.0.0/16` → `local` (VPC local)
- `0.0.0.0/0` → `nat-07af2cba6905c324c` (NAT Gateway)

---

## Security Groups

### Security Group: `sg-0f3b84d2c20aca45f`
**Name:** `kainam-clickhouse-sg`  
**Description:** ClickHouse SG

#### Inbound Rules
| Port | Protocol | Source | Description |
|------|----------|--------|-------------|
| 9000 | TCP | `10.10.0.0/16` | ClickHouse native protocol (from APP VPC) |
| 8123 | TCP | `10.10.0.0/16` | ClickHouse HTTP interface (from APP VPC) |
| 8000 | TCP | (All) | - |
| 8443 | TCP | (All) | - |

#### Outbound Rules
| Port | Protocol | Destination | Description |
|------|----------|-------------|-------------|
| All | All | `0.0.0.0/0` | Allow all outbound traffic |

---

## EC2 Instances

| Instance ID | Name | Type | State | Private IP | Public IP | Subnet | Security Groups |
|-------------|------|------|-------|------------|-----------|--------|----------------|
| `i-051fd4a637a7fe4cd` | kimball-backend | t3.xlarge | running | `10.20.3.47` | None | `subnet-0cc747cfb8a43268e` (Private-2b) | `sg-0f3b84d2c20aca45f` |

**Launch Time:** December 2, 2025, 18:27:28 UTC

---

## Network Architecture Summary

```
┌─────────────────────────────────────────────────────────┐
│         KAINAM CLICKHOUSE VPC (10.20.0.0/16)            │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Public Subnet (10.20.1.0/24) - us-east-2a      │  │
│  │  ┌────────────────────────────────────────────┐ │  │
│  │  │ NAT Gateway                                │ │  │
│  │  │ Public IP: 13.58.127.195                  │ │  │
│  │  │ Private IP: 10.20.1.145                   │ │  │
│  │  └────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                              │
│                          │ (Routes via NAT)             │
│                          ▼                              │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Private Subnet (10.20.3.0/24) - us-east-2b    │  │
│  │  ┌────────────────────────────────────────────┐ │  │
│  │  │ kimball-backend (i-051fd4a637a7fe4cd)     │ │  │
│  │  │ Private IP: 10.20.3.47                   │ │  │
│  │  │ Type: t3.xlarge                          │ │  │
│  │  └────────────────────────────────────────────┘ │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Private Subnet (10.20.2.0/24) - us-east-2a    │  │
│  │  (Available for additional resources)           │  │
│  └──────────────────────────────────────────────────┘  │
│                                                          │
│  Internet Gateway: igw-03db1c9edea3cc30a               │
└─────────────────────────────────────────────────────────┘
```

---

## Key Points

1. **Kimball Backend Server:**
   - Located in private subnet (`subnet-0cc747cfb8a43268e`)
   - No direct public IP access
   - Outbound internet via NAT Gateway (`13.58.127.195`)
   - Accessible from APP VPC (`10.10.0.0/16`) via VPC peering

2. **Network Access:**
   - Private subnets route outbound traffic through NAT Gateway
   - Public subnet has direct internet access via IGW
   - VPC peering configured with APP VPC (`10.10.0.0/16`)

3. **Security:**
   - Security group allows ClickHouse ports from APP VPC
   - Outbound traffic allowed to all destinations
   - No direct public access to EC2 instances

4. **Public IP for Outbound Traffic:**
   - **NAT Gateway Public IP:** `13.58.127.195`
   - This is the IP used for all outbound internet traffic from private subnets

---

## Access Methods

To access the Kimball backend server (`10.20.3.47`):

1. **From APP VPC:** Direct access via VPC peering (ports 8123, 9000 allowed)
2. **From Internet:** Not directly accessible (private subnet)
3. **Via Bastion:** No bastion host found in this VPC
4. **Via Systems Manager:** AWS Systems Manager Session Manager (if configured)
5. **Via VPN:** If VPN connection is established

---

## Related Resources

- **APP VPC:** `vpc-0558ab8c529b1693a` (10.10.0.0/16) - Connected via VPC peering
- **NAT Gateway:** Provides outbound internet access for private subnets
- **Elastic IP:** `13.58.127.195` attached to NAT Gateway


