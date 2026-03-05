import { Duration } from "aws-cdk-lib";
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as targets from 'aws-cdk-lib/aws-route53-targets';
import { Construct } from "constructs";
import { Origin } from "./origin";

interface DNSProps {
    origins: Origin[];
    zoneName: string;
    hostedZoneId: string;
    recordName: string;
}


export class DNS extends Construct {
    public weigtedDomain: string;
    public directDomains: string[];

    constructor(scope: Construct, id: string, props: DNSProps) {
        super(scope, id);

        this.weigtedDomain = `${props.recordName}.${props.zoneName}`;

        const hostedZone = route53.HostedZone.fromHostedZoneAttributes(this, 'HostedZone', {
            zoneName: props.zoneName,
            hostedZoneId: props.hostedZoneId
        });

        this.directDomains = [];
        // Create DNS records for each ALB
        props.origins.forEach((origin) => {

            new route53.CnameRecord(this, `ALBRecord-${origin.id}`, {
                zone: hostedZone,
                domainName: origin.alb.loadBalancerDnsName,
                ttl: Duration.seconds(0),
                weight: 10, // For demo purposes only. in most cases you would like to use Latency Based routing
                recordName: props.recordName,
            });

            // Create Alias record for each ALB
            const albDomainName = `alb-${origin.id}.${props.recordName}`;
            new route53.ARecord(this, `ALBRecord-${origin.id}-direct`, {
                zone: hostedZone,
                target: route53.RecordTarget.fromAlias(new targets.LoadBalancerTarget(origin.alb)),
                recordName: albDomainName,
            });

            this.directDomains.push(`${albDomainName}.${props.zoneName}`);
        })
    }
}