/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  async app(input) {
    const pkg = await import('./package.json')
    if ((input.stage !== 'prod' && input.stage !== 'dev') || !process.env.AWS_REGION) {
      throw new Error('Deployment requires stage dev or prod and AWS_REGION')
    }
    return { name: pkg.name, home: 'aws', protect: true, removal: 'retain', providers: { aws: { region: process.env.AWS_REGION } } }
  },
  async run() {
    const name = process.env.SITE_DOMAIN
    const cert = process.env.CERTIFICATE_ARN
    const expected = $app.stage === 'prod' ? 'welcome.sideby.community' : 'welcome-dev.sideby.community'
    if (name !== expected || !cert) throw new Error(`Set SITE_DOMAIN=${expected} and CERTIFICATE_ARN`)
    const origin = `https://${name}`
    const parameter = `/sideby-site/${$app.stage}/contact/recipient`
    const account = (await aws.getCallerIdentity()).accountId
    const region = process.env.AWS_REGION
    const api = new sst.aws.ApiGatewayV2('ContactApi', {
      cors: { allowOrigins: [origin], allowMethods: ['POST'], allowHeaders: ['content-type'] },
      transform: {
        stage(args) {
          args.defaultRouteSettings = { throttlingBurstLimit: 5, throttlingRateLimit: 1 }
          args.accessLogSettings = undefined
        },
      },
    })
    api.route('POST /contact', {
      handler: 'api/contact.handler',
      timeout: '10 seconds',
      environment: { SITE_ORIGIN: origin, RECIPIENT_PARAMETER: parameter },
      permissions: [
        { actions: ['ssm:GetParameter'], resources: [`arn:aws:ssm:${region}:${account}:parameter${parameter}`] },
        { actions: ['ses:SendEmail'], resources: [`arn:aws:ses:${region}:${account}:identity/sideby.community`] },
      ],
    })

    const alerts = new aws.sns.Topic('ContactAlerts')
    const alarm = {
      comparisonOperator: 'GreaterThanOrEqualToThreshold',
      evaluationPeriods: 1, threshold: 1, period: 300, statistic: 'Sum',
      treatMissingData: 'notBreaching', alarmActions: [alerts.arn],
    }
    new aws.cloudwatch.MetricAlarm('ContactFailures', {
      ...alarm, namespace: 'AWS/ApiGateway', metricName: '5xx', dimensions: { ApiId: api.nodes.api.id },
    })
    new aws.cloudwatch.MetricAlarm('MailBounces', {
      ...alarm, namespace: 'AWS/SES', metricName: 'Bounce',
    })

    const contactEndpoint = api.url.apply(url => `${url}/contact`)
    const site = new sst.aws.StaticSite('Landing', {
      build: { command: 'pnpm build', output: 'dist' },
      environment: { VITE_CONTACT_ENDPOINT: contactEndpoint },
      domain: { name, cert, dns: false },
    })
    if (!site.nodes.cdn) throw new Error('Landing site requires a CloudFront distribution')
    return { url: site.url, distribution: site.nodes.cdn.nodes.distribution.domainName, contactAlerts: alerts.arn, contactEndpoint }
  },
})
